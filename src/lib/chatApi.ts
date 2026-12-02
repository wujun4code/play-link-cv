import type { Locale } from '../i18n/types';

export const CHAT_API_BASE = (
  import.meta.env.VITE_CHAT_API_BASE || 'https://chat.link-cv.com'
).replace(/\/+$/, '');

export const CHAT_SESSION_STORAGE_KEY = 'play_link_cv_chat_session_v1';

export type ChatSenderType = 'visitor' | 'owner' | 'assistant' | 'bot' | 'system';

export interface AllowedBot {
  botId: string;
  displayNameZh: string;
  displayNameEn: string;
  descriptionZh?: string;
  descriptionEn?: string;
  isDefault?: boolean;
}

export interface ChatMessage {
  id: number;
  session_id: string;
  sender_type: ChatSenderType;
  sender_name_zh: string;
  sender_name_en: string;
  bot_id: string | null;
  content: string;
  mentions: string | string[];
  created_at: string;
}

export interface StoredChatSession {
  sessionId: string;
  visitorToken: string;
}

export interface SessionInitResponse {
  sessionId: string;
  visitorToken: string;
  visitorName?: string;
  visitorRole?: string;
  lang?: Locale;
  allowedBots: AllowedBot[];
  messages: ChatMessage[];
}

export interface MessagesPollResponse {
  allowedBots: AllowedBot[];
  messages: ChatMessage[];
}

export interface SendMessageResponse {
  ok?: boolean;
  allowedBots: AllowedBot[];
  messages: ChatMessage[];
}

export interface ProfilePatchResponse {
  ok?: boolean;
  visitorName?: string;
  visitorRole?: string;
  lang?: Locale;
}

export class ChatApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ChatApiError';
    this.status = status;
  }
}

export const DEFAULT_ALLOWED_BOTS: AllowedBot[] = [
  {
    botId: '找工作助理',
    displayNameZh: '骏的助理',
    displayNameEn: "Jun's Assistant",
    descriptionZh: '吴骏的专属求职与简历助理，解答项目经历、技术栈、JD 匹配与远程协作问题',
    descriptionEn: "Jun Wu's dedicated career & resume assistant for projects, tech stack, JD fit & remote hiring",
    isDefault: true,
  },
];

export function loadStoredSession(): StoredChatSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CHAT_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredChatSession>;
    if (
      typeof parsed.sessionId === 'string' &&
      parsed.sessionId.trim() &&
      typeof parsed.visitorToken === 'string' &&
      parsed.visitorToken.trim()
    ) {
      return {
        sessionId: parsed.sessionId,
        visitorToken: parsed.visitorToken,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: StoredChatSession): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CHAT_SESSION_STORAGE_KEY,
      JSON.stringify({
        sessionId: session.sessionId,
        visitorToken: session.visitorToken,
      }),
    );
  } catch {
    // ignore storage errors
  }
}

export function clearStoredSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    // non-json error response
  }

  if (!res.ok) {
    const errMsg =
      payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
        ? payload.error
        : `HTTP ${res.status}`;
    throw new ChatApiError(errMsg, res.status);
  }

  return payload as T;
}

export async function initOrResumeSession(params: {
  sessionId?: string;
  visitorToken?: string;
  lang: Locale;
}): Promise<SessionInitResponse> {
  const res = await fetch(`${CHAT_API_BASE}/api/session`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...(params.sessionId ? { sessionId: params.sessionId } : {}),
      ...(params.visitorToken ? { visitorToken: params.visitorToken } : {}),
      lang: params.lang,
    }),
  });
  return parseJsonResponse<SessionInitResponse>(res);
}

export async function pollSessionMessages(params: {
  sessionId: string;
  visitorToken: string;
  afterId: number;
}): Promise<MessagesPollResponse> {
  const url = `${CHAT_API_BASE}/api/sessions/${encodeURIComponent(params.sessionId)}/messages?afterId=${encodeURIComponent(String(params.afterId))}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'X-Visitor-Token': params.visitorToken,
    },
  });
  return parseJsonResponse<MessagesPollResponse>(res);
}

export async function sendChatMessage(params: {
  sessionId: string;
  visitorToken: string;
  content: string;
  lang: Locale;
}): Promise<SendMessageResponse> {
  const res = await fetch(
    `${CHAT_API_BASE}/api/sessions/${encodeURIComponent(params.sessionId)}/messages`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Visitor-Token': params.visitorToken,
      },
      body: JSON.stringify({
        content: params.content,
        lang: params.lang,
      }),
    },
  );
  return parseJsonResponse<SendMessageResponse>(res);
}

export async function updateVisitorProfile(params: {
  sessionId: string;
  visitorToken: string;
  visitorName?: string;
  visitorRole?: string;
  lang?: Locale;
}): Promise<ProfilePatchResponse> {
  const body: Record<string, string> = {};
  if (params.visitorName !== undefined) body.visitorName = params.visitorName;
  if (params.visitorRole !== undefined) body.visitorRole = params.visitorRole;
  if (params.lang !== undefined) body.lang = params.lang;

  const res = await fetch(
    `${CHAT_API_BASE}/api/sessions/${encodeURIComponent(params.sessionId)}/profile`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Visitor-Token': params.visitorToken,
      },
      body: JSON.stringify(body),
    },
  );
  return parseJsonResponse<ProfilePatchResponse>(res);
}

export function mergeMessagesById(
  existing: ChatMessage[],
  incoming: ChatMessage[],
): ChatMessage[] {
  if (!incoming.length) return existing;
  const byId = new Map<number, ChatMessage>();
  for (const msg of existing) {
    byId.set(msg.id, msg);
  }
  for (const msg of incoming) {
    byId.set(msg.id, msg);
  }
  return Array.from(byId.values()).sort((a, b) => a.id - b.id);
}

export function getBotDisplayName(bot: AllowedBot, lang: Locale): string {
  return lang === 'zh' ? bot.displayNameZh : bot.displayNameEn;
}
