import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowsClockwise,
  At,
  CaretDown,
  CaretUp,
  ChatCircle,
  Check,
  CheckCircle,
  CircleNotch,
  Minus,
  PaperPlaneTilt,
  Robot,
  ShieldCheck,
  User,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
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
const EASE_WEIGHTED = [0.22, 1, 0.36, 1] as const;

const STARTER_PROMPTS: Record<Locale, string[]> = {
  zh: [
    '聊聊你的 .NET + AI 架构经验',
    '发一段 JD 看看匹配度',
    '想约吴骏本人聊远程岗位',
  ],
  en: [
    'Walk me through your .NET and AI stack',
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
              ? 'inline-block rounded bg-black/10 px-1 font-medium text-[#141415]'
              : 'inline-block rounded border border-[#5B9BD5]/30 bg-[#5B9BD5]/15 px-1 font-medium text-[#EDEDED]'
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
  const shouldReduceMotion = useReducedMotion();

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

  useEffect(() => {
    let maxId = lastServerIdRef.current;
    for (const msg of messages) {
      if (msg.id > maxId) {
        maxId = msg.id;
      }
    }
    lastServerIdRef.current = maxId;
  }, [messages]);

  useEffect(() => {
    if (!isOpen) return;
    const id = window.requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [isOpen, messages.length, sending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
  }, [input, isOpen]);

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

  useEffect(() => {
    if (!isOpen) {
      setMentionOpen(false);
      return;
    }
    setUnreadCount(0);
    if (!sessionReady) {
      void ensureSession();
    }
  }, [isOpen, sessionReady, ensureSession]);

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
        // Silent retry on next interval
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
    locale === 'zh' ? 'AI 助理秒回 · 本人随时在线' : 'AI assistant · Direct to Jun';

  return (
    <div className="no-print print:hidden">
      {/* Floating Launcher Button (Flat Graphite, 16px outer - 8px padding = 8px inner radius) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            key="chat-launcher"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.3, ease: EASE_WEIGHTED }}
            onClick={() => setIsOpen(true)}
            title={launcherSubtitle}
            aria-label={`${launcherTitle} — ${launcherSubtitle}`}
            data-testid="live-chat-launcher"
            className="focus-ring btn-inset-highlight group fixed right-4 bottom-4 z-40 flex max-w-[calc(100vw-2rem)] cursor-pointer items-center gap-3 rounded-2xl border border-white/[0.12] bg-[#181818]/95 p-2 pr-4 text-left backdrop-blur-xl transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.20] hover:bg-[#1F1F1F] active:scale-[0.98] sm:right-6 sm:bottom-6"
          >
            {/* Flat Icon Container */}
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.10] bg-[#1F1F1F] text-[#EDEDED]">
              <ChatCircle size={16} weight="regular" />
              <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#4CC38A] ring-2 ring-[#181818]" />
            </span>

            {/* Bilingual Copy */}
            <span className="min-w-0">
              <span className="title-4 block truncate text-[#EDEDED]">{launcherTitle}</span>
              <span className="caption-5 block truncate text-[#85858B] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[#A1A1A6]">
                {launcherSubtitle}
              </span>
            </span>

            {/* Unread Count Badge */}
            {unreadCount > 0 && (
              <span
                data-testid="live-chat-unread-badge"
                className="caption-3 absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EDEDED] px-1.5 font-mono tabular-nums text-[#141415] ring-2 ring-[#141415]"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Group Chat Panel (Flat Graphite, Nested Radii) */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            key="chat-panel"
            role="dialog"
            aria-label={
              locale === 'zh'
                ? '在线群聊 · play.link-cv.com'
                : 'Live group chat · play.link-cv.com'
            }
            data-testid="live-chat-panel"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: EASE_WEIGHTED }}
            className="fixed inset-x-3 bottom-3 z-40 flex h-[min(84dvh,640px)] flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#181818] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[420px]"
          >
            {/* Header */}
            <header className="shrink-0 bg-[#1F1F1F] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="title-4 truncate text-[#EDEDED]">
                    {locale === 'zh'
                      ? '在线群聊 · play.link-cv.com'
                      : 'Live group chat · play.link-cv.com'}
                  </h2>

                  {/* Quiet Live Status Line */}
                  <div className="caption-5 mt-1 flex items-center gap-2 text-[#A1A1A6]">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#4CC38A]" />
                    <span className="truncate">
                      {locale === 'zh'
                        ? '骏的助理在线 · 同步吴骏本人'
                        : "Jun's assistant live · Direct to Jun"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={locale === 'zh' ? '最小化聊天窗口' : 'Minimize chat panel'}
                  data-testid="live-chat-close"
                  className="focus-ring inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.10] bg-[#181818] text-[#A1A1A6] transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] hover:text-[#EDEDED] active:scale-[0.98]"
                >
                  <Minus size={16} weight="regular" />
                </button>
              </div>

              {/* Participant Meta Strip */}
              <div
                className="mt-3 flex flex-wrap items-center gap-2"
                data-testid="live-chat-participants"
              >
                <span className="caption-5 inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#181818] px-2 py-1 text-[#EDEDED]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4CC38A]" />
                  <span>{locale === 'zh' ? '吴骏' : 'Jun Wu'}</span>
                </span>

                {allowedBots.map((bot) => {
                  const isDefault = isDefaultAssistantBot(bot);
                  return (
                    <span
                      key={bot.botId}
                      className="caption-5 inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#181818] px-2 py-1 font-mono text-[#A1A1A6]"
                    >
                      <Robot
                        size={14}
                        weight="regular"
                        className={isDefault ? 'text-[#5B9BD5]' : 'text-[#85858B]'}
                      />
                      <span>@{getBotDisplayName(bot, locale)}</span>
                    </span>
                  );
                })}
              </div>
            </header>

            <div className="h-px bg-white/[0.08]" />

            {/* Optional Visitor Identity Strip */}
            <div className="shrink-0 bg-[#141415] px-4 py-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(visitorName);
                    setDraftRole(visitorRole);
                    setIdentityOpen((v) => !v);
                  }}
                  data-testid="live-chat-identity-toggle"
                  className="focus-ring caption-4 flex min-w-0 cursor-pointer items-center gap-2 rounded py-1 text-[#A1A1A6] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[#EDEDED]"
                >
                  <User size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                  {visitorName || visitorRole ? (
                    <span className="truncate text-[#EDEDED]">
                      {[visitorName, visitorRole].filter(Boolean).join(' · ')}
                    </span>
                  ) : (
                    <span className="truncate text-[#85858B]">
                      {locale === 'zh'
                        ? '填写称呼或公司（可选）'
                        : 'Add name or company (optional)'}
                    </span>
                  )}
                  {identityOpen ? (
                    <CaretUp size={14} weight="regular" className="shrink-0 text-[#85858B]" />
                  ) : (
                    <CaretDown size={14} weight="regular" className="shrink-0 text-[#85858B]" />
                  )}
                </button>

                {identitySavedNotice && (
                  <span className="caption-5 inline-flex shrink-0 items-center gap-1 text-[#4CC38A]">
                    <Check size={14} weight="regular" />
                    <span>{locale === 'zh' ? '已同步给吴骏' : 'Synced to Jun'}</span>
                  </span>
                )}
              </div>

              {identityOpen && (
                <form onSubmit={handleSaveIdentity} className="mt-2 pb-1">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      maxLength={40}
                      placeholder={locale === 'zh' ? '你的称呼 / 姓名' : 'Your name'}
                      className="focus-ring caption-5 w-full rounded-lg border border-white/[0.10] bg-[#181818] px-3 py-2 text-[#EDEDED] placeholder:text-[#85858B]"
                    />
                    <input
                      type="text"
                      value={draftRole}
                      onChange={(e) => setDraftRole(e.target.value)}
                      maxLength={60}
                      placeholder={
                        locale === 'zh' ? '公司 / 职位（如 HR、CTO）' : 'Role / Company'
                      }
                      className="focus-ring caption-5 w-full rounded-lg border border-white/[0.10] bg-[#181818] px-3 py-2 text-[#EDEDED] placeholder:text-[#85858B]"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIdentityOpen(false)}
                      className="focus-ring button-xsm cursor-pointer rounded-lg px-3 py-1.5 text-[#85858B] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1F1F1F] hover:text-[#EDEDED]"
                    >
                      {locale === 'zh' ? '取消' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      disabled={savingIdentity || !session}
                      className="focus-ring button-xsm inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#EDEDED] px-3 py-1.5 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {savingIdentity && <CircleNotch size={14} className="animate-spin" />}
                      <span>{locale === 'zh' ? '保存' : 'Save'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="h-px bg-white/[0.08]" />

            {/* Scope & Safety Notice */}
            <div className="shrink-0 bg-[#141415] px-4 py-2">
              <p className="caption-5 flex items-start gap-2 text-[#85858B]">
                <ShieldCheck size={16} weight="regular" className="mt-0.5 shrink-0 text-[#85858B]" />
                <span>
                  {locale === 'zh'
                    ? '仅限交流吴骏的简历、项目、工作与 JD 岗位；默认仅可 @骏的助理，其他专属助理需吴骏授权后方可加入。'
                    : "Scope: Jun Wu's resume, projects, roles, and JDs only. Only @Jun's Assistant is enabled by default; other assistants require Jun's approval."}
                </span>
              </p>
            </div>

            <div className="h-px bg-white/[0.08]" />

            {/* Error Banner */}
            {errorMsg && (
              <div className="shrink-0 bg-[#1F1F1F] px-4 py-2">
                <div className="caption-4 flex items-center justify-between gap-2 text-[#E5484D]">
                  <span className="flex items-center gap-2">
                    <WarningCircle size={16} weight="regular" className="shrink-0" />
                    <span>{errorMsg}</span>
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    {!sessionReady && (
                      <button
                        type="button"
                        onClick={() => void ensureSession()}
                        className="focus-ring caption-4 inline-flex cursor-pointer items-center gap-1 rounded border border-white/[0.10] bg-[#181818] px-2 py-1 text-[#EDEDED] hover:bg-[#272727]"
                      >
                        <ArrowsClockwise size={14} weight="regular" />
                        <span>{locale === 'zh' ? '重试' : 'Retry'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setErrorMsg(null)}
                      aria-label="Dismiss error"
                      className="focus-ring cursor-pointer rounded p-1 text-[#A1A1A6] hover:bg-[#272727] hover:text-[#EDEDED]"
                    >
                      <X size={14} weight="regular" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Message List */}
            <div
              className="flex-1 space-y-3 overflow-y-auto bg-[#141415] p-4"
              data-testid="live-chat-messages"
            >
              {initializing && messages.length === 0 ? (
                <div className="space-y-3 py-2" aria-label="Loading messages">
                  <div className="h-12 w-3/4 rounded-xl bg-[#1F1F1F]" />
                  <div className="ml-auto h-10 w-1/2 rounded-xl bg-[#272727]" />
                  <p className="caption-5 text-center text-[#85858B]">
                    {locale === 'zh' ? '正在连接在线群聊…' : 'Connecting to live chat…'}
                  </p>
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
                        <div key={msg.id} className="flex justify-center py-1">
                          <span className="caption-5 rounded-lg border border-white/[0.08] bg-[#181818] px-3 py-1 text-center text-[#85858B]">
                            {renderHighlightedContent(msg.content, allowedBots, false)}
                          </span>
                        </div>
                      );
                    }

                    if (msg.sender_type === 'visitor') {
                      return (
                        <div key={msg.id} className="flex flex-col items-end">
                          <div className="body-6 max-w-[85%] rounded-xl rounded-br bg-[#EDEDED] px-3 py-2 text-[#141415]">
                            <p className="whitespace-pre-wrap break-words">
                              {renderHighlightedContent(msg.content, allowedBots, true)}
                            </p>
                          </div>
                          <span className="caption-5 mt-1 px-1 font-mono tabular-nums text-[#85858B]">
                            {senderName || (locale === 'zh' ? '你' : 'You')}
                            {timeStr ? ` · ${timeStr}` : ''}
                          </span>
                        </div>
                      );
                    }

                    const isOwner = msg.sender_type === 'owner';
                    const isAssistant = msg.sender_type === 'assistant';

                    const badgeLabel = isOwner
                      ? locale === 'zh'
                        ? '本人 · 已认证'
                        : 'Jun · Verified'
                      : isAssistant
                        ? locale === 'zh'
                          ? 'AI 助理'
                          : 'AI assistant'
                        : locale === 'zh'
                          ? '专属助理 · 只读'
                          : 'Assistant · Read only';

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
                        <div className="mb-1 flex flex-wrap items-center gap-2 px-1">
                          <span className="caption-3 text-[#EDEDED]">{displaySender}</span>
                          <span className="caption-5 inline-flex items-center gap-1 rounded border border-white/[0.08] bg-[#1F1F1F] px-2 py-0.5 text-[#A1A1A6]">
                            {isOwner ? (
                              <CheckCircle size={12} weight="regular" className="text-[#4CC38A]" />
                            ) : (
                              <Robot
                                size={12}
                                weight="regular"
                                className={isAssistant ? 'text-[#5B9BD5]' : 'text-[#85858B]'}
                              />
                            )}
                            <span>{badgeLabel}</span>
                          </span>
                          {timeStr && (
                            <span className="caption-5 font-mono tabular-nums text-[#85858B]">
                              {timeStr}
                            </span>
                          )}
                        </div>
                        <div className="body-6 max-w-[90%] rounded-xl rounded-tl border border-white/[0.08] bg-[#1F1F1F] px-3 py-2 text-[#EDEDED]">
                          <p className="whitespace-pre-wrap break-words">
                            {renderHighlightedContent(msg.content, allowedBots, false)}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {/* Starter Prompt Chips */}
                  {!hasVisitorSentMessage && sessionReady && !sending && (
                    <div className="pt-2" data-testid="live-chat-starters">
                      <p className="caption-5 mb-2 text-[#85858B]">
                        {locale === 'zh' ? '试试这样开场' : 'Quick starters'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {STARTER_PROMPTS[locale].map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => void handleSendText(prompt)}
                            className="focus-ring caption-4 cursor-pointer rounded-lg border border-white/[0.10] bg-[#181818] px-3 py-2 text-left text-[#EDEDED] transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.16] hover:bg-[#272727] active:scale-[0.98]"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sending / Replying Indicator */}
                  {sending && (
                    <div className="flex items-center gap-2 pt-1">
                      <div className="caption-5 inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#1F1F1F] px-3 py-2 text-[#A1A1A6]">
                        <CircleNotch size={14} weight="regular" className="animate-spin text-[#5B9BD5]" />
                        <span>
                          {sendingExpectsAssistantReply
                            ? locale === 'zh'
                              ? '骏的助理正在回复…'
                              : "Jun's assistant is replying…"
                            : locale === 'zh'
                              ? '正在发送并同步给吴骏…'
                              : 'Sending and syncing to Jun…'}
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="h-px bg-white/[0.08]" />

            {/* Composer Area + Floating @ Mention Popover */}
            <div className="relative shrink-0 bg-[#181818] p-3">
              {/* @ Mention Autocomplete Popover */}
              <AnimatePresence>
                {mentionOpen && (
                  <motion.div
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    transition={{ duration: 0.2, ease: EASE_WEIGHTED }}
                    role="listbox"
                    aria-label={locale === 'zh' ? '可 @ 的助理与 Bot' : 'Mentionable bots'}
                    data-testid="live-chat-mention-popover"
                    className="absolute inset-x-3 bottom-full mb-2 overflow-hidden rounded-xl border border-white/[0.12] bg-[#1F1F1F]"
                  >
                    <div className="caption-5 flex items-center justify-between px-3 py-2 text-[#85858B]">
                      <span>
                        {locale === 'zh' ? '选择要 @ 的群内助理' : 'Mention an authorized assistant'}
                      </span>
                      <span className="rounded border border-white/[0.10] bg-[#181818] px-1.5 py-0.5 font-mono text-[#A1A1A6]">
                        Esc
                      </span>
                    </div>
                    <div className="h-px bg-white/[0.08]" />

                    {filteredBots.length === 0 ? (
                      <div className="caption-5 px-3 py-3 text-[#85858B]">
                        {locale === 'zh' ? '没有匹配的已授权助理' : 'No matching authorized assistants'}
                      </div>
                    ) : (
                      <ul className="max-h-44 overflow-y-auto p-1">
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
                                  e.preventDefault();
                                  insertBotMention(bot);
                                }}
                                onMouseEnter={() => setMentionIndex(index)}
                                data-testid={`mention-option-${bot.botId}`}
                                className={`flex w-full cursor-pointer items-start gap-2 rounded-lg p-2 text-left transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                  active
                                    ? 'bg-[#272727] text-[#EDEDED]'
                                    : 'text-[#A1A1A6] hover:bg-[#272727]'
                                }`}
                              >
                                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border border-white/[0.10] bg-[#181818]">
                                  <Robot
                                    size={14}
                                    weight="regular"
                                    className={isDefault ? 'text-[#5B9BD5]' : 'text-[#85858B]'}
                                  />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-center gap-2">
                                    <span className="caption-3 truncate text-[#EDEDED]">
                                      @{displayName}
                                    </span>
                                    <span className="caption-5 rounded bg-[#181818] px-1.5 py-0.5 text-[#A1A1A6]">
                                      {isDefault
                                        ? locale === 'zh'
                                          ? 'AI 助理'
                                          : 'AI assistant'
                                        : locale === 'zh'
                                          ? '专属助理'
                                          : 'Assistant'}
                                    </span>
                                  </span>
                                  {desc && (
                                    <span className="caption-5 mt-0.5 block line-clamp-2 text-[#85858B]">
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

              {/* Input Row (12px outer radius - 4px padding = 8px inner radius) */}
              <div className="flex items-end gap-2 rounded-xl border border-white/[0.10] bg-[#141415] p-1 focus-within:border-white/[0.22]">
                <button
                  type="button"
                  onClick={handleToggleMentionButton}
                  title={locale === 'zh' ? '提及助理 (@)' : 'Mention assistant (@)'}
                  aria-label={locale === 'zh' ? '提及助理' : 'Mention assistant'}
                  data-testid="live-chat-at-button"
                  className={`focus-ring flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mentionOpen
                      ? 'bg-[#272727] text-[#5B9BD5]'
                      : 'text-[#85858B] hover:bg-[#1F1F1F] hover:text-[#EDEDED]'
                  }`}
                >
                  <At size={16} weight="regular" />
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
                        ? '给吴骏留言，或输入 @骏的助理 提问'
                        : "Message Jun, or @Jun's Assistant for resume Q&A"
                      : locale === 'zh'
                        ? '问简历、发 JD，或输入 @ 呼叫助理'
                        : 'Ask about resume, share a JD, or type @'
                  }
                  className="body-6 max-h-[108px] min-h-[32px] flex-1 resize-none bg-transparent py-1.5 text-[#EDEDED] placeholder:text-[#85858B] focus:outline-none disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={() => void handleSendText(input)}
                  disabled={!sessionReady || sending || !input.trim()}
                  aria-label={locale === 'zh' ? '发送消息' : 'Send message'}
                  data-testid="live-chat-send"
                  className="focus-ring flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#EDEDED] text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#272727] disabled:text-[#85858B]"
                >
                  {sending ? (
                    <CircleNotch size={16} weight="regular" className="animate-spin" />
                  ) : (
                    <PaperPlaneTilt size={16} weight="regular" />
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
