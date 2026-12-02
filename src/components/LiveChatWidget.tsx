import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  AtSign,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  MessageSquare,
  Minimize2,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/context';
import type { Locale } from '../i18n/types';
import {
  ChatApiError,
  DEFAULT_ALLOWED_BOTS,
  clearStoredSession,
  getBotDisplayName,
  initOrResumeSession,
  loadStoredSession,
  mergeMessagesById,
  pollSessionMessages,
  saveStoredSession,
  sendChatMessage,
  updateVisitorProfile,
  type AllowedBot,
  type ChatMessage,
  type StoredChatSession,
} from '../lib/chatApi';

const OPEN_POLL_INTERVAL_MS = 2500;
const MINIMIZED_POLL_INTERVAL_MS = 12000;

const STARTER_PROMPTS: Record<Locale, string[]> = {
  zh: [
    '聊聊你的 .NET + AI 架构经验',
    '发一段 JD 看看匹配度',
    '想约吴骏本人聊远程岗位',
  ],
  en: [
    'Walk me through your .NET + AI stack',
    'Check fit against a JD',
    "I'd like to chat with Jun directly",
  ],
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function isDefaultAssistantBot(bot: AllowedBot): boolean {
  return Boolean(bot.isDefault || bot.botId === '找工作助理');
}

function hasPriorAssistantOrOwnerReply(messages: ChatMessage[]): boolean {
  const persisted = messages.filter((m) => m.id > 0);
  if (persisted.some((m) => m.sender_type === 'owner')) return true;

  let firstVisitorId: number | null = null;
  let assistantCount = 0;
  for (const m of persisted) {
    if (m.sender_type === 'visitor' && firstVisitorId === null) {
      firstVisitorId = m.id;
    }
    if (m.sender_type === 'assistant') {
      assistantCount += 1;
      if (firstVisitorId !== null && m.id > firstVisitorId) {
        return true;
      }
    }
  }
  return assistantCount >= 2;
}

function mentionsDefaultAssistant(text: string, allowedBots: AllowedBot[]): boolean {
  const lower = text.toLowerCase();
  const tokens = new Set<string>(['骏的助理', "jun's assistant", 'juns assistant', '找工作助理']);
  for (const bot of allowedBots) {
    if (!isDefaultAssistantBot(bot)) continue;
    if (bot.botId) tokens.add(bot.botId.toLowerCase());
    if (bot.displayNameZh) tokens.add(bot.displayNameZh.toLowerCase());
    if (bot.displayNameEn) tokens.add(bot.displayNameEn.toLowerCase());
  }
  for (const token of tokens) {
    if (lower.includes(`@${token}`)) return true;
  }
  return false;
}

function renderHighlightedContent(
  content: string,
  allowedBots: AllowedBot[],
  isVisitor: boolean,
): React.ReactNode {
  const knownNames = new Set<string>(['骏的助理', "Jun's Assistant", '吴骏', 'Jun Wu']);
  for (const bot of allowedBots) {
    if (bot.displayNameZh) knownNames.add(bot.displayNameZh);
    if (bot.displayNameEn) knownNames.add(bot.displayNameEn);
    if (bot.botId) knownNames.add(bot.botId);
  }

  const sortedNames = Array.from(knownNames)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp);

  const pattern = sortedNames.length
    ? new RegExp(`(@(?:${sortedNames.join('|')})|@[\\w\\u4e00-\\u9fa5.-]+)`, 'g')
    : /(@[\w\u4e00-\u9fa5.-]+)/g;

  const parts = content.split(pattern);
  if (parts.length <= 1) return content;

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('@') && part.length > 1) {
      return (
        <span
          key={idx}
          className={
            isVisitor
              ? 'inline-block rounded bg-white/20 px-1 py-0.5 font-medium text-white'
              : 'inline-block rounded bg-indigo-500/20 px-1 py-0.5 font-medium text-indigo-200 ring-1 ring-inset ring-indigo-400/30'
          }
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

interface MentionMatch {
  start: number;
  end: number;
  query: string;
}

function detectMentionTrigger(text: string, cursorPos: number): MentionMatch | null {
  const beforeCursor = text.slice(0, cursorPos);
  const match = beforeCursor.match(/(?:^|\s)@([^\s@]*)$/);
  if (!match) return null;
  const query = match[1] ?? '';
  const start = cursorPos - query.length - 1;
  return { start, end: cursorPos, query };
}

export const LiveChatWidget: React.FC = () => {
  const { locale } = useI18n();

  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState<StoredChatSession | null>(() => loadStoredSession());
  const [sessionReady, setSessionReady] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [allowedBots, setAllowedBots] = useState<AllowedBot[]>(DEFAULT_ALLOWED_BOTS);
  const [unreadCount, setUnreadCount] = useState(0);

  // Visitor optional identity
  const [visitorName, setVisitorName] = useState('');
  const [visitorRole, setVisitorRole] = useState('');
  const [draftName, setDraftName] = useState('');
  const [draftRole, setDraftRole] = useState('');
  const [identityOpen, setIdentityOpen] = useState(false);
  const [savingIdentity, setSavingIdentity] = useState(false);
  const [identitySavedNotice, setIdentitySavedNotice] = useState(false);

  // Composer & @ mention popover
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sendingExpectsAssistantReply, setSendingExpectsAssistantReply] = useState(true);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionMode, setMentionMode] = useState<'typing' | 'button'>('button');
  const [mentionRange, setMentionRange] = useState<MentionMatch | null>(null);
  const [mentionIndex, setMentionIndex] = useState(0);

  // Error banner
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const initInFlightRef = useRef(false);
  const isOpenRef = useRef(isOpen);
  const lastServerIdRef = useRef(0);
  const prevLocaleRef = useRef<Locale>(locale);
  const seededStoredSessionRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  // Keep highest positive server message id in a ref for polling
  useEffect(() => {
    let maxId = lastServerIdRef.current;
    for (const msg of messages) {
      if (msg.id > maxId) {
        maxId = msg.id;
      }
    }
    lastServerIdRef.current = maxId;
  }, [messages]);

  // Auto-scroll to newest message when open
  useEffect(() => {
    if (!isOpen) return;
    const id = window.requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [isOpen, messages.length, sending]);

  // Auto-resize composer textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
  }, [input, isOpen]);

  // Filter bots for @ mention popover (strictly from backend allowedBots)
  const filteredBots = useMemo(() => {
    if (mentionMode === 'button' || !mentionRange?.query) {
      return allowedBots;
    }
    const q = mentionRange.query.toLowerCase();
    return allowedBots.filter((bot) => {
      return (
        bot.displayNameZh.toLowerCase().includes(q) ||
        bot.displayNameEn.toLowerCase().includes(q) ||
        bot.botId.toLowerCase().includes(q)
      );
    });
  }, [allowedBots, mentionMode, mentionRange]);

  useEffect(() => {
    setMentionIndex(0);
  }, [filteredBots.length, mentionOpen]);

  // Ensure session is initialized / resumed
  const ensureSession = useCallback(async () => {
    if (initInFlightRef.current) return;
    initInFlightRef.current = true;
    setInitializing(true);
    setErrorMsg(null);

    const existing = loadStoredSession();
    try {
      let data;
      try {
        data = await initOrResumeSession({
          sessionId: existing?.sessionId,
          visitorToken: existing?.visitorToken,
          lang: locale,
        });
      } catch (err) {
        if (
          existing &&
          err instanceof ChatApiError &&
          (err.status === 401 || err.status === 403 || err.status === 404)
        ) {
          clearStoredSession();
          data = await initOrResumeSession({ lang: locale });
        } else {
          throw err;
        }
      }

      const nextSession: StoredChatSession = {
        sessionId: data.sessionId,
        visitorToken: data.visitorToken,
      };
      saveStoredSession(nextSession);
      setSession(nextSession);
      setAllowedBots(data.allowedBots?.length ? data.allowedBots : DEFAULT_ALLOWED_BOTS);
      setMessages((prev) => mergeMessagesById(prev.filter((m) => m.id > 0), data.messages || []));
      if (typeof data.visitorName === 'string') {
        setVisitorName(data.visitorName);
        setDraftName(data.visitorName);
      }
      if (typeof data.visitorRole === 'string') {
        setVisitorRole(data.visitorRole);
        setDraftRole(data.visitorRole);
      }
      setSessionReady(true);
    } catch {
      setErrorMsg(
        locale === 'zh'
          ? '暂时无法连接到在线群聊服务，请稍后重试。'
          : 'Unable to connect to live chat right now. Please try again.',
      );
    } finally {
      setInitializing(false);
      initInFlightRef.current = false;
    }
  }, [locale]);

  // Silently seed existing stored session on mount so background unread polling has accurate lastId
  useEffect(() => {
    if (!session || sessionReady || seededStoredSessionRef.current) return;
    seededStoredSessionRef.current = true;

    let cancelled = false;
    pollSessionMessages({
      sessionId: session.sessionId,
      visitorToken: session.visitorToken,
      afterId: 0,
    })
      .then((res) => {
        if (cancelled) return;
        if (res.allowedBots?.length) {
          setAllowedBots(res.allowedBots);
        }
        if (res.messages?.length) {
          setMessages((prev) => mergeMessagesById(prev, res.messages));
          const maxId = res.messages.reduce((acc, m) => (m.id > acc ? m.id : acc), 0);
          lastServerIdRef.current = Math.max(lastServerIdRef.current, maxId);
        }
      })
      .catch((err) => {
        if (
          err instanceof ChatApiError &&
          (err.status === 401 || err.status === 403 || err.status === 404)
        ) {
          clearStoredSession();
          if (!cancelled) setSession(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [session, sessionReady]);

  // Open panel -> initialize/resume session & clear unread
  useEffect(() => {
    if (!isOpen) return;
    setUnreadCount(0);
    if (!sessionReady) {
      void ensureSession();
    }
  }, [isOpen, sessionReady, ensureSession]);

  // Sync language changes to active session
  useEffect(() => {
    if (prevLocaleRef.current === locale) return;
    prevLocaleRef.current = locale;
    if (!session) return;

    void updateVisitorProfile({
      sessionId: session.sessionId,
      visitorToken: session.visitorToken,
      lang: locale,
    }).catch(() => {
      // non-blocking sync
    });
  }, [locale, session]);

  // Incremental polling (2500ms while open, 12000ms while minimized if session exists)
  useEffect(() => {
    if (!session) return;
    const intervalMs = isOpen ? OPEN_POLL_INTERVAL_MS : MINIMIZED_POLL_INTERVAL_MS;
    let inFlight = false;
    let cancelled = false;

    const runPoll = async () => {
      if (cancelled || inFlight) return;
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        return;
      }
      inFlight = true;
      try {
        const res = await pollSessionMessages({
          sessionId: session.sessionId,
          visitorToken: session.visitorToken,
          afterId: lastServerIdRef.current,
        });
        if (cancelled) return;

        if (res.allowedBots?.length) {
          setAllowedBots(res.allowedBots);
        }

        if (res.messages?.length) {
          const prevMaxId = lastServerIdRef.current;
          const genuinelyNew = res.messages.filter((m) => m.id > prevMaxId);
          if (genuinelyNew.length > 0) {
            setMessages((prev) => mergeMessagesById(prev, genuinelyNew));
            if (!isOpenRef.current) {
              const incomingReplies = genuinelyNew.filter((m) => m.sender_type !== 'visitor');
              if (incomingReplies.length > 0) {
                setUnreadCount((count) => count + incomingReplies.length);
              }
            }
          }
        }
      } catch {
        // Silent retry on next interval so transient blips don't disrupt UX
      } finally {
        inFlight = false;
      }
    };

    const timerId = window.setInterval(() => {
      void runPoll();
    }, intervalMs);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void runPoll();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(timerId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [session, isOpen]);

  const hasPriorReply = useMemo(() => hasPriorAssistantOrOwnerReply(messages), [messages]);

  const handleSendText = useCallback(
    async (rawText: string) => {
      const content = rawText.trim();
      if (!content || sending || !session) return;

      const expectsReply = !hasPriorReply || mentionsDefaultAssistant(content, allowedBots);
      setErrorMsg(null);
      setMentionOpen(false);
      setSendingExpectsAssistantReply(expectsReply);
      setSending(true);
      setInput('');

      const tempId = -Date.now();
      const optimisticMsg: ChatMessage = {
        id: tempId,
        session_id: session.sessionId,
        sender_type: 'visitor',
        sender_name_zh: visitorName || '访客',
        sender_name_en: visitorName || 'Visitor',
        bot_id: null,
        content,
        mentions: '[]',
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, optimisticMsg]);

      try {
        const res = await sendChatMessage({
          sessionId: session.sessionId,
          visitorToken: session.visitorToken,
          content,
          lang: locale,
        });
        if (res.allowedBots?.length) {
          setAllowedBots(res.allowedBots);
        }
        setMessages((prev) => {
          const withoutTemp = prev.filter((m) => m.id !== tempId);
          return mergeMessagesById(withoutTemp, res.messages || []);
        });
      } catch {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setInput(content);
        setErrorMsg(
          locale === 'zh'
            ? '发送失败，请检查网络后重试。'
            : 'Failed to send message. Please check your connection and try again.',
        );
      } finally {
        setSending(false);
        window.requestAnimationFrame(() => {
          textareaRef.current?.focus();
        });
      }
    },
    [sending, session, visitorName, locale, hasPriorReply, allowedBots],
  );

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || savingIdentity) return;

    setSavingIdentity(true);
    setErrorMsg(null);
    try {
      const cleanName = draftName.trim();
      const cleanRole = draftRole.trim();
      const res = await updateVisitorProfile({
        sessionId: session.sessionId,
        visitorToken: session.visitorToken,
        visitorName: cleanName,
        visitorRole: cleanRole,
        lang: locale,
      });
      setVisitorName(res.visitorName ?? cleanName);
      setVisitorRole(res.visitorRole ?? cleanRole);
      setIdentityOpen(false);
      setIdentitySavedNotice(true);
      window.setTimeout(() => setIdentitySavedNotice(false), 2600);
    } catch {
      setErrorMsg(
        locale === 'zh'
          ? '保存称呼失败，请稍后再试。'
          : 'Could not save your profile right now.',
      );
    } finally {
      setSavingIdentity(false);
    }
  };

  const insertBotMention = useCallback(
    (bot: AllowedBot) => {
      const displayName = getBotDisplayName(bot, locale);
      const token = `@${displayName} `;
      const el = textareaRef.current;

      if (mentionMode === 'typing' && mentionRange) {
        const before = input.slice(0, mentionRange.start);
        const after = input.slice(mentionRange.end);
        const nextVal = `${before}${token}${after}`;
        const nextCursor = before.length + token.length;
        setInput(nextVal);
        setMentionOpen(false);
        setMentionRange(null);
        window.requestAnimationFrame(() => {
          if (el) {
            el.focus();
            el.setSelectionRange(nextCursor, nextCursor);
          }
        });
        return;
      }

      const cursor = el?.selectionStart ?? input.length;
      const before = input.slice(0, cursor);
      const after = input.slice(cursor);
      const needsSpaceBefore = before.length > 0 && !/\s$/.test(before);
      const insertion = `${needsSpaceBefore ? ' ' : ''}${token}`;
      const nextVal = `${before}${insertion}${after}`;
      const nextCursor = before.length + insertion.length;

      setInput(nextVal);
      setMentionOpen(false);
      setMentionRange(null);

      window.requestAnimationFrame(() => {
        if (el) {
          el.focus();
          el.setSelectionRange(nextCursor, nextCursor);
        }
      });
    },
    [input, locale, mentionMode, mentionRange],
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    const cursor = e.target.selectionStart ?? val.length;
    setInput(val);

    const match = detectMentionTrigger(val, cursor);
    if (match) {
      setMentionMode('typing');
      setMentionRange(match);
      setMentionOpen(true);
    } else if (mentionMode === 'typing') {
      setMentionOpen(false);
      setMentionRange(null);
    }
  };

  const handleToggleMentionButton = () => {
    if (mentionOpen && mentionMode === 'button') {
      setMentionOpen(false);
      return;
    }
    setMentionMode('button');
    setMentionRange(null);
    setMentionOpen(true);
    textareaRef.current?.focus();
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;

    if (mentionOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMentionOpen(false);
        return;
      }
      if (filteredBots.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setMentionIndex((idx) => (idx + 1) % filteredBots.length);
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setMentionIndex((idx) => (idx - 1 + filteredBots.length) % filteredBots.length);
          return;
        }
        if (e.key === 'Enter' || e.key === 'Tab') {
          e.preventDefault();
          insertBotMention(filteredBots[mentionIndex] ?? filteredBots[0]);
          return;
        }
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSendText(input);
    }
  };

  const hasVisitorSentMessage = useMemo(
    () => messages.some((m) => m.sender_type === 'visitor'),
    [messages],
  );

  const launcherTitle = locale === 'zh' ? '和骏聊聊' : 'Chat with Jun';
  const launcherSubtitle =
    locale === 'zh' ? 'AI 助理秒回 · 本人随时在线' : 'AI Assistant · Direct to Jun';

  return (
    <div className="no-print print:hidden">
      {/* Floating Launcher Button (Bottom-Right) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            key="chat-launcher"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.94 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={() => setIsOpen(true)}
            title={launcherSubtitle}
            aria-label={`${launcherTitle} — ${launcherSubtitle}`}
            data-testid="live-chat-launcher"
            className="group fixed right-4 bottom-4 z-40 flex max-w-[calc(100vw-2rem)] cursor-pointer items-center gap-3 rounded-2xl border border-white/[0.14] bg-[#0D1322]/95 px-4 py-2.5 text-left shadow-[0_18px_50px_-14px_rgba(0,0,0,0.85),0_0_0_1px_rgba(99,102,241,0.16)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400/50 hover:bg-[#111A30] hover:shadow-[0_22px_54px_-14px_rgba(79,70,229,0.45)] sm:right-6 sm:bottom-6"
          >
            {/* Glowing Avatar Orb */}
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-400/35 bg-gradient-to-br from-indigo-500/25 via-violet-500/20 to-emerald-500/20 text-indigo-200 shadow-inner transition group-hover:border-indigo-400/60">
              <MessageSquare className="h-4 w-4 text-indigo-200" />
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0D1322]" />
              </span>
            </span>

            {/* Bilingual Copy */}
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-semibold tracking-tight text-white">
                <span className="truncate">{launcherTitle}</span>
              </span>
              <span className="block truncate text-[11px] font-medium text-slate-400 transition group-hover:text-slate-300">
                {launcherSubtitle}
              </span>
            </span>

            {/* Unread Badge */}
            {unreadCount > 0 && (
              <span
                data-testid="live-chat-unread-badge"
                className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-400 px-1.5 font-mono text-[11px] font-bold text-slate-950 shadow-lg ring-2 ring-[#070B14]"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Group Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            key="chat-panel"
            role="dialog"
            aria-label={
              locale === 'zh'
                ? '在线群聊 · play.link-cv.com'
                : 'Live Group Chat · play.link-cv.com'
            }
            data-testid="live-chat-panel"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-3 bottom-3 z-40 flex h-[min(84dvh,650px)] flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0D1322]/96 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.9),0_0_0_1px_rgba(148,163,184,0.08)] backdrop-blur-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[420px]"
          >
            {/* Header */}
            <header className="shrink-0 border-b border-white/[0.08] bg-gradient-to-b from-[#131C32] to-[#0D1322] px-4 pt-3.5 pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate font-display text-sm font-bold tracking-tight text-white">
                      {locale === 'zh'
                        ? '在线群聊 · play.link-cv.com'
                        : 'Live Group Chat · play.link-cv.com'}
                    </h2>
                  </div>

                  {/* Live Status Pill */}
                  <div className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-200">
                    <span className="relative flex h-1.5 w-1.5 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    </span>
                    <span className="truncate">
                      {locale === 'zh'
                        ? '骏的助理秒回 · 吴骏实时在线'
                        : "Jun's Assistant Live · Direct to Jun"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={locale === 'zh' ? '最小化聊天窗口' : 'Minimize chat panel'}
                  data-testid="live-chat-close"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-slate-300 transition hover:border-white/[0.16] hover:bg-white/[0.1] hover:text-white"
                >
                  <Minimize2 className="h-4 w-4" />
                </button>
              </div>

              {/* Participant Pills */}
              <div
                className="mt-2.5 flex flex-wrap items-center gap-1.5"
                data-testid="live-chat-participants"
              >
                {/* Owner pill: Jun Wu */}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>{locale === 'zh' ? '吴骏' : 'Jun Wu'}</span>
                </span>

                {/* Dynamic allowedBots pills */}
                {allowedBots.map((bot) => {
                  const isDefault = isDefaultAssistantBot(bot);
                  return (
                    <span
                      key={bot.botId}
                      className={
                        isDefault
                          ? 'inline-flex items-center gap-1 rounded-full border border-violet-400/30 bg-violet-500/15 px-2 py-0.5 text-[11px] font-medium text-violet-200'
                          : 'inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2 py-0.5 text-[11px] font-medium text-cyan-200'
                      }
                    >
                      {isDefault ? (
                        <Sparkles className="h-2.5 w-2.5 text-violet-300" />
                      ) : (
                        <Bot className="h-2.5 w-2.5 text-cyan-300" />
                      )}
                      <span>@{getBotDisplayName(bot, locale)}</span>
                    </span>
                  );
                })}
              </div>
            </header>

            {/* Optional Visitor Identity Strip */}
            <div className="shrink-0 border-b border-white/[0.07] bg-[#0B111E] px-4 py-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(visitorName);
                    setDraftRole(visitorRole);
                    setIdentityOpen((v) => !v);
                  }}
                  data-testid="live-chat-identity-toggle"
                  className="flex min-w-0 cursor-pointer items-center gap-1.5 text-xs text-slate-300 transition hover:text-white"
                >
                  <UserRound className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                  {visitorName || visitorRole ? (
                    <span className="truncate font-medium text-indigo-200">
                      {[visitorName, visitorRole].filter(Boolean).join(' · ')}
                    </span>
                  ) : (
                    <span className="truncate text-slate-400">
                      {locale === 'zh'
                        ? '填写称呼/公司（可选）'
                        : 'Add name / company (optional)'}
                    </span>
                  )}
                  {identityOpen ? (
                    <ChevronUp className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  )}
                </button>

                {identitySavedNotice && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-emerald-300">
                    <Check className="h-3 w-3" />
                    {locale === 'zh' ? '已同步给吴骏' : 'Synced to Jun'}
                  </span>
                )}
              </div>

              <AnimatePresence initial={false}>
                {identityOpen && (
                  <motion.form
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    onSubmit={handleSaveIdentity}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        maxLength={40}
                        placeholder={locale === 'zh' ? '你的称呼 / 姓名' : 'Your name'}
                        className="w-full rounded-lg border border-white/[0.1] bg-[#070B14] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={draftRole}
                        onChange={(e) => setDraftRole(e.target.value)}
                        maxLength={60}
                        placeholder={
                          locale === 'zh' ? '公司 / 职位（如 HR、CTO）' : 'Role / Company'
                        }
                        className="w-full rounded-lg border border-white/[0.1] bg-[#070B14] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none"
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIdentityOpen(false)}
                        className="cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-slate-200"
                      >
                        {locale === 'zh' ? '取消' : 'Cancel'}
                      </button>
                      <button
                        type="submit"
                        disabled={savingIdentity || !session}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-indigo-400/40 bg-indigo-500/20 px-2.5 py-1 text-[11px] font-semibold text-indigo-100 transition hover:bg-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {savingIdentity && <Loader2 className="h-3 w-3 animate-spin" />}
                        {locale === 'zh' ? '保存' : 'Save'}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>

            {/* Scope & Safety Banner */}
            <div className="shrink-0 border-b border-white/[0.06] bg-indigo-950/25 px-4 py-1.5">
              <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-300/80" />
                <span>
                  {locale === 'zh'
                    ? '仅限交流吴骏的简历、项目、工作与 JD 岗位；默认仅可 @骏的助理，其他专属助理需吴骏授权后方可加入。'
                    : "Chat scope: Jun Wu's resume, projects, roles & JDs only. Only @Jun's Assistant is enabled by default; other assistants require Jun's approval."}
                </span>
              </p>
            </div>

            {/* Error Banner */}
            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="shrink-0 overflow-hidden border-b border-rose-400/20 bg-rose-950/50 px-4 py-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-rose-200">
                    <span className="flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                      <span>{errorMsg}</span>
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      {!sessionReady && (
                        <button
                          type="button"
                          onClick={() => void ensureSession()}
                          className="inline-flex cursor-pointer items-center gap-1 rounded border border-rose-400/30 bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-100 hover:bg-rose-500/25"
                        >
                          <RefreshCw className="h-3 w-3" />
                          {locale === 'zh' ? '重试' : 'Retry'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setErrorMsg(null)}
                        aria-label="Dismiss error"
                        className="cursor-pointer rounded p-0.5 text-rose-300 hover:bg-rose-500/20"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Message List */}
            <div
              className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5"
              data-testid="live-chat-messages"
            >
              {initializing && messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-2.5 text-slate-400">
                  <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
                  <span className="text-xs">
                    {locale === 'zh'
                      ? '正在连接在线群聊…'
                      : 'Connecting to live chat…'}
                  </span>
                </div>
              ) : (
                <>
                  {messages.map((msg) => {
                    const senderName =
                      locale === 'zh'
                        ? msg.sender_name_zh || msg.sender_name_en
                        : msg.sender_name_en || msg.sender_name_zh;
                    const timeStr = formatTime(msg.created_at);

                    if (msg.sender_type === 'system') {
                      return (
                        <div key={msg.id} className="flex justify-center py-0.5">
                          <span className="rounded-full border border-white/[0.08] bg-white/[0.05] px-3 py-1 text-center text-[11px] text-slate-300">
                            {renderHighlightedContent(msg.content, allowedBots, false)}
                          </span>
                        </div>
                      );
                    }

                    if (msg.sender_type === 'visitor') {
                      return (
                        <div key={msg.id} className="flex flex-col items-end">
                          <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-indigo-400/35 bg-gradient-to-br from-indigo-600 to-indigo-500/95 px-3.5 py-2.5 text-[13px] leading-relaxed text-white shadow-md">
                            <p className="whitespace-pre-wrap break-words">
                              {renderHighlightedContent(msg.content, allowedBots, true)}
                            </p>
                          </div>
                          <span className="mt-1 px-1 text-[10px] text-slate-500">
                            {senderName || (locale === 'zh' ? '你' : 'You')}
                            {timeStr ? ` · ${timeStr}` : ''}
                          </span>
                        </div>
                      );
                    }

                    const isOwner = msg.sender_type === 'owner';
                    const isAssistant = msg.sender_type === 'assistant';

                    const cardClasses = isOwner
                      ? 'border-emerald-400/30 bg-emerald-950/35'
                      : isAssistant
                        ? 'border-violet-400/25 bg-violet-950/30'
                        : 'border-cyan-400/30 bg-cyan-950/30';

                    const badgeClasses = isOwner
                      ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                      : isAssistant
                        ? 'border-violet-400/35 bg-violet-500/15 text-violet-200'
                        : 'border-cyan-400/35 bg-cyan-500/15 text-cyan-200';

                    const badgeLabel = isOwner
                      ? locale === 'zh'
                        ? '本人 · 已认证'
                        : 'Jun · Verified'
                      : isAssistant
                        ? locale === 'zh'
                          ? 'AI 助理'
                          : 'AI Assistant'
                        : locale === 'zh'
                          ? '专属助理 · 只读授权'
                          : 'Assistant · Read-Only';

                    const displaySender =
                      senderName ||
                      (isOwner
                        ? locale === 'zh'
                          ? '吴骏'
                          : 'Jun Wu'
                        : isAssistant
                          ? locale === 'zh'
                            ? '骏的助理'
                            : "Jun's Assistant"
                          : locale === 'zh'
                            ? '专属助理'
                            : 'Assistant');

                    return (
                      <div key={msg.id} className="flex flex-col items-start">
                        <div className="mb-1 flex flex-wrap items-center gap-1.5 px-0.5">
                          <span className="text-[11px] font-semibold text-slate-200">
                            {displaySender}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.25 text-[10px] font-medium ${badgeClasses}`}
                          >
                            {isOwner && <CheckCircle2 className="h-2.5 w-2.5" />}
                            {isAssistant && <Sparkles className="h-2.5 w-2.5" />}
                            {!isOwner && !isAssistant && <Bot className="h-2.5 w-2.5" />}
                            <span>{badgeLabel}</span>
                          </span>
                          {timeStr && (
                            <span className="text-[10px] text-slate-500">{timeStr}</span>
                          )}
                        </div>
                        <div
                          className={`max-w-[90%] rounded-2xl rounded-tl-sm border px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-100 shadow-sm ${cardClasses}`}
                        >
                          <p className="whitespace-pre-wrap break-words">
                            {renderHighlightedContent(msg.content, allowedBots, false)}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {/* Starter Prompt Chips (only before visitor sends first message) */}
                  {!hasVisitorSentMessage && sessionReady && !sending && (
                    <div className="pt-1" data-testid="live-chat-starters">
                      <p className="mb-2 text-[11px] font-medium text-slate-400">
                        {locale === 'zh' ? '试试这样开场：' : 'Quick starters:'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {STARTER_PROMPTS[locale].map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => void handleSendText(prompt)}
                            className="cursor-pointer rounded-xl border border-indigo-400/25 bg-indigo-500/10 px-3 py-1.5 text-left text-xs font-medium text-indigo-100 transition hover:border-indigo-400/55 hover:bg-indigo-500/20 hover:text-white"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Typing / Sending Indicator */}
                  {sending && (
                    <div className="flex items-center gap-2 pt-1">
                      <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-violet-400/25 bg-violet-950/35 px-3 py-2 text-xs text-violet-200">
                        <span className="flex items-center gap-1">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-300 [animation-delay:-0.25s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-300 [animation-delay:-0.12s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-300" />
                        </span>
                        <span className="text-[11px] text-violet-200/90">
                          {sendingExpectsAssistantReply
                            ? locale === 'zh'
                              ? '骏的助理正在回复…'
                              : "Jun's Assistant is replying…"
                            : locale === 'zh'
                              ? '正在发送并同步给吴骏…'
                              : 'Sending & syncing to Jun…'}
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Composer Area + Floating @ Mention Popover */}
            <div className="relative shrink-0 border-t border-white/[0.08] bg-[#090E1B] px-3 pt-2.5 pb-3">
              {/* @ Mention Autocomplete Popover */}
              <AnimatePresence>
                {mentionOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    role="listbox"
                    aria-label={locale === 'zh' ? '可 @ 的助理与 Bot' : 'Mentionable bots'}
                    data-testid="live-chat-mention-popover"
                    className="absolute inset-x-3 bottom-full mb-2 overflow-hidden rounded-xl border border-white/[0.14] bg-[#10182B]/98 shadow-2xl backdrop-blur-xl"
                  >
                    <div className="flex items-center justify-between border-b border-white/[0.07] px-3 py-1.5 text-[11px] font-medium text-slate-400">
                      <span>
                        {locale === 'zh'
                          ? '选择要 @ 的群内助理'
                          : 'Mention an authorized bot'}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">ESC</span>
                    </div>

                    {filteredBots.length === 0 ? (
                      <div className="px-3 py-2.5 text-xs text-slate-400">
                        {locale === 'zh'
                          ? '没有匹配的已授权 Bot'
                          : 'No matching authorized bots'}
                      </div>
                    ) : (
                      <ul className="max-h-44 overflow-y-auto p-1.5">
                        {filteredBots.map((bot, index) => {
                          const isDefault = isDefaultAssistantBot(bot);
                          const active = index === mentionIndex;
                          const displayName = getBotDisplayName(bot, locale);
                          const desc =
                            locale === 'zh'
                              ? bot.descriptionZh || bot.descriptionEn
                              : bot.descriptionEn || bot.descriptionZh;

                          return (
                            <li key={bot.botId} role="option" aria-selected={active}>
                              <button
                                type="button"
                                onMouseDown={(e) => {
                                  // Keep textarea focus clean
                                  e.preventDefault();
                                  insertBotMention(bot);
                                }}
                                onMouseEnter={() => setMentionIndex(index)}
                                data-testid={`mention-option-${bot.botId}`}
                                className={`flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                                  active
                                    ? 'bg-indigo-500/20 text-white'
                                    : 'text-slate-200 hover:bg-white/[0.06]'
                                }`}
                              >
                                <span
                                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                                    isDefault
                                      ? 'border-violet-400/35 bg-violet-500/15 text-violet-300'
                                      : 'border-cyan-400/35 bg-cyan-500/15 text-cyan-300'
                                  }`}
                                >
                                  {isDefault ? (
                                    <Sparkles className="h-3.5 w-3.5" />
                                  ) : (
                                    <Bot className="h-3.5 w-3.5" />
                                  )}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-center gap-1.5">
                                    <span className="truncate text-xs font-semibold text-white">
                                      @{displayName}
                                    </span>
                                    <span
                                      className={`rounded-full px-1.5 py-0.25 text-[10px] font-medium ${
                                        isDefault
                                          ? 'bg-violet-500/20 text-violet-200'
                                          : 'bg-cyan-500/20 text-cyan-200'
                                      }`}
                                    >
                                      {isDefault
                                        ? locale === 'zh'
                                          ? 'AI 助理'
                                          : 'AI Assistant'
                                        : locale === 'zh'
                                          ? '专属助理'
                                          : 'Assistant'}
                                    </span>
                                  </span>
                                  {desc && (
                                    <span className="mt-0.5 block line-clamp-2 text-[11px] leading-snug text-slate-400">
                                      {desc}
                                    </span>
                                  )}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Input Row */}
              <div className="flex items-end gap-1.5 rounded-xl border border-white/[0.1] bg-[#0D1322] px-2 py-1.5 focus-within:border-indigo-400/55 focus-within:ring-1 focus-within:ring-indigo-400/25">
                <button
                  type="button"
                  onClick={handleToggleMentionButton}
                  title={locale === 'zh' ? '提及助理 (@)' : 'Mention assistant (@)'}
                  aria-label={locale === 'zh' ? '提及助理' : 'Mention assistant'}
                  data-testid="live-chat-at-button"
                  className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition ${
                    mentionOpen
                      ? 'bg-indigo-500/25 text-indigo-200'
                      : 'text-slate-400 hover:bg-white/[0.06] hover:text-indigo-200'
                  }`}
                >
                  <AtSign className="h-4 w-4" />
                </button>

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={handleTextareaKeyDown}
                  disabled={!sessionReady || sending}
                  data-testid="live-chat-input"
                  placeholder={
                    hasPriorReply
                      ? locale === 'zh'
                        ? '直接给吴骏留言，或输入 @骏的助理 提问…'
                        : "Message Jun directly, or @Jun's Assistant for resume Q&A…"
                      : locale === 'zh'
                        ? '问简历、发 JD，或输入 @ 呼叫助理…'
                        : 'Ask about resume, share a JD, or type @…'
                  }
                  className="max-h-[108px] min-h-[32px] flex-1 resize-none bg-transparent py-1.5 text-[13px] leading-snug text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={() => void handleSendText(input)}
                  disabled={!sessionReady || sending || !input.trim()}
                  aria-label={locale === 'zh' ? '发送消息' : 'Send message'}
                  data-testid="live-chat-send"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-indigo-500 text-white shadow-sm transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-white/[0.06] disabled:text-slate-500"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};
