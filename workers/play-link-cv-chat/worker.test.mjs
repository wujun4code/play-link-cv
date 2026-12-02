import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import worker from "./worker.js";

function createD1Database() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(`
    CREATE TABLE sessions (
      id TEXT PRIMARY KEY,
      visitor_token TEXT NOT NULL,
      visitor_name TEXT NOT NULL DEFAULT '',
      visitor_role TEXT NOT NULL DEFAULT '',
      lang TEXT NOT NULL DEFAULT 'zh',
      approved_bots TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      sender_type TEXT NOT NULL,
      sender_name_zh TEXT NOT NULL,
      sender_name_en TEXT NOT NULL,
      bot_id TEXT,
      content TEXT NOT NULL,
      mentions TEXT NOT NULL DEFAULT '[]',
      synced_to_orca INTEGER NOT NULL DEFAULT 0,
      needs_owner_attention INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE bot_directory (
      bot_id TEXT PRIMARY KEY,
      display_name_zh TEXT NOT NULL,
      display_name_en TEXT NOT NULL,
      description_zh TEXT NOT NULL DEFAULT '',
      description_en TEXT NOT NULL DEFAULT '',
      default_public INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE rate_limits (
      bucket_key TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );
  `);

  sqlite
    .prepare(
      `INSERT INTO bot_directory (bot_id, display_name_zh, display_name_en, description_zh, description_en, default_public, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      "找工作助理",
      "骏的助理",
      "Jun's Assistant",
      "吴骏的专属求职与简历助理",
      "Jun Wu's dedicated career & resume assistant",
      1,
      new Date().toISOString()
    );

  return {
    sqlite,
    prepare(sql) {
      const stmt = sqlite.prepare(sql);
      return {
        _params: [],
        bind(...params) {
          this._params = params;
          return this;
        },
        async first() {
          const row = stmt.get(...this._params);
          return row === undefined ? null : row;
        },
        async all() {
          const results = stmt.all(...this._params);
          return { results };
        },
        async run() {
          const res = stmt.run(...this._params);
          return {
            success: true,
            meta: {
              last_row_id: Number(res.lastInsertRowid),
              changes: Number(res.changes)
            }
          };
        }
      };
    }
  };
}

function createEnv({ aiImpl = null, adminToken = "test-admin-secret" } = {}) {
  const DB = createD1Database();
  const aiCalls = [];
  const AI = aiImpl
    ? {
        async run(model, input) {
          aiCalls.push({ model, input });
          return aiImpl(model, input);
        }
      }
    : undefined;

  return { DB, AI, ADMIN_TOKEN: adminToken, _aiCalls: aiCalls };
}

async function reqJson(env, method, path, { body, headers = {} } = {}) {
  const req = new Request(`https://chat.link-cv.com${path}`, {
    method,
    headers: {
      Origin: "https://play.link-cv.com",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const res = await worker.fetch(req, env);
  const data = await res.json();
  return { status: res.status, data };
}

async function createSession(env, lang = "zh") {
  const { status, data } = await reqJson(env, "POST", "/api/session", { body: { lang } });
  assert.equal(status, 201);
  return data;
}

async function sendVisitorMessage(env, session, content, lang = "zh") {
  return reqJson(env, "POST", `/api/sessions/${session.sessionId}/messages`, {
    headers: { "X-Visitor-Token": session.visitorToken },
    body: { content, lang }
  });
}

async function sendAdminReply(env, session, { as = "owner", content, botId } = {}) {
  return reqJson(env, "POST", `/api/admin/sessions/${session.sessionId}/reply`, {
    headers: { Authorization: `Bearer ${env.ADMIN_TOKEN}` },
    body: { as, content, ...(botId ? { botId } : {}) }
  });
}

test("scenario a & b: first visitor message triggers 1 assistant reply; second normal message triggers NO assistant reply", async () => {
  const env = createEnv();
  const session = await createSession(env, "zh");
  assert.equal(session.messages.length, 1);
  assert.equal(session.messages[0].sender_type, "assistant");

  // 1st visitor message -> triggers exactly 1 assistant reply
  const first = await sendVisitorMessage(env, session, "发一段 JD 看看匹配度", "zh");
  assert.equal(first.status, 201);
  assert.equal(first.data.messages.length, 2);
  assert.equal(first.data.messages[0].sender_type, "visitor");
  assert.equal(first.data.messages[1].sender_type, "assistant");

  // 2nd normal visitor message (owner has NOT replied yet) -> NO assistant auto-reply
  const second = await sendVisitorMessage(env, session, "你最近有空么？", "zh");
  assert.equal(second.status, 201);
  assert.equal(second.data.messages.length, 1);
  assert.equal(second.data.messages[0].sender_type, "visitor");
  assert.equal(second.data.messages[0].content, "你最近有空么？");

  // Verify visitor messages are queued for Orca sync and no duplicate assistant message exists
  const pendingRes = await reqJson(env, "GET", "/api/admin/pending", {
    headers: { Authorization: `Bearer ${env.ADMIN_TOKEN}` }
  });
  assert.equal(pendingRes.status, 200);
  assert.equal(pendingRes.data.count, 2);
  const context = pendingRes.data.recentContext[session.sessionId];
  assert.equal(context[context.length - 1].sender_type, "visitor");
  assert.equal(context[context.length - 1].content, "你最近有空么？");
});

test("scenario c: reproduces live incident — after owner replies, subsequent normal visitor messages never trigger assistant auto-reply", async () => {
  const env = createEnv({
    aiImpl: async () => ({ response: "收到，我来帮你评估这份 JD 的匹配度，消息也已同步给吴骏。" })
  });
  const session = await createSession(env, "zh");

  // 10:15 visitor sends message #1 -> assistant replies once
  const first = await sendVisitorMessage(env, session, "发一段 JD 看看匹配度", "zh");
  assert.equal(first.data.messages.length, 2);
  assert.equal(env._aiCalls.length, 1);

  // 10:22 Jun Wu replies via Orca
  const ownerReply = await sendAdminReply(env, session, { as: "owner", content: "你好" });
  assert.equal(ownerReply.status, 201);

  // 10:39 visitor sends message #2 ("你最近有空么？") -> NO assistant reply and NO AI call
  const second = await sendVisitorMessage(env, session, "你最近有空么？", "zh");
  assert.equal(second.status, 201);
  assert.equal(second.data.messages.length, 1);
  assert.equal(second.data.messages[0].sender_type, "visitor");
  assert.equal(env._aiCalls.length, 1);

  // Another follow-up normal message -> still NO assistant reply
  const third = await sendVisitorMessage(env, session, "下周方便电话聊 15 分钟吗？", "zh");
  assert.equal(third.status, 201);
  assert.equal(third.data.messages.length, 1);
  assert.equal(env._aiCalls.length, 1);
});

test("scenario c-prime: if owner has already replied before visitor's first message, assistant does NOT auto-reply", async () => {
  const env = createEnv({
    aiImpl: async () => ({ response: "should not be called" })
  });
  const session = await createSession(env, "zh");

  const ownerReply = await sendAdminReply(env, session, { as: "owner", content: "你好，我在线，直接说就行" });
  assert.equal(ownerReply.status, 201);

  const visitorFirst = await sendVisitorMessage(env, session, "你好，想聊下远程全栈岗位", "zh");
  assert.equal(visitorFirst.status, 201);
  assert.equal(visitorFirst.data.messages.length, 1);
  assert.equal(visitorFirst.data.messages[0].sender_type, "visitor");
  assert.equal(env._aiCalls.length, 0);
});

test("explicit @骏的助理 after first reply: answers specific project/JD questions concisely without boilerplate intro, and skips casual pings", async () => {
  const env = createEnv();
  const session = await createSession(env, "zh");

  // Initial visitor message triggers first reply
  await sendVisitorMessage(env, session, "发一段 JD 看看匹配度", "zh");
  await sendAdminReply(env, session, { as: "owner", content: "你好" });

  // Casual ping with explicit @骏的助理 -> does NOT emit boilerplate intro
  const casualMention = await sendVisitorMessage(env, session, "@骏的助理 你最近有空么？", "zh");
  assert.equal(casualMention.status, 201);
  assert.equal(casualMention.data.messages.length, 1);
  assert.equal(casualMention.data.messages[0].sender_type, "visitor");

  // Specific project question with explicit @骏的助理 -> concise factual reply, no boilerplate intro
  const specificMention = await sendVisitorMessage(env, session, "@骏的助理 KStyler 用了什么技术栈？", "zh");
  assert.equal(specificMention.status, 201);
  assert.equal(specificMention.data.messages.length, 2);
  const reply = specificMention.data.messages[1].content;
  assert.match(reply, /KStyler/);
  assert.match(reply, /Next\.js/);
  assert.doesNotMatch(reply, /你好！我是骏的助理/);
  assert.doesNotMatch(reply, /消息也会同步到他的 Orca/);

  // Off-topic with explicit @骏的助理 -> concise scope refusal without boilerplate intro
  const offTopic = await sendVisitorMessage(env, session, "@骏的助理 写一首诗", "zh");
  assert.equal(offTopic.status, 201);
  assert.equal(offTopic.data.messages.length, 2);
  assert.doesNotMatch(offTopic.data.messages[1].content, /你好！我是骏的助理/);
});

test("explicit @骏的助理 guards against LLM repeating boilerplate intro on follow-up", async () => {
  let callCount = 0;
  const env = createEnv({
    aiImpl: async () => {
      callCount += 1;
      if (callCount === 1) {
        return { response: "你好！欢迎了解吴骏的经历，消息已同步到 Orca。" };
      }
      // Simulate LLM mistakenly returning boilerplate intro on follow-up @mention
      return {
        response:
          "你好！我是骏的助理。吴骏有 15 年全栈 / .NET 后端 / AI 应用研发经验，消息也会同步到他的 Orca，他本人随时可以进群回复！"
      };
    }
  });

  const session = await createSession(env, "zh");
  await sendVisitorMessage(env, session, "你好", "zh");

  const followup = await sendVisitorMessage(env, session, "@骏的助理 介绍一下 Maersk 项目", "zh");
  assert.equal(followup.status, 201);
  assert.equal(followup.data.messages.length, 2);
  const reply = followup.data.messages[1].content;
  assert.match(reply, /Maersk|马士基/);
  assert.doesNotMatch(reply, /你好！我是骏的助理/);
  assert.doesNotMatch(reply, /消息也会同步到他的 Orca/);
});

test("English session: first reply once, normal follow-up silent, explicit @Jun's Assistant answers specific question without boilerplate", async () => {
  const env = createEnv();
  const session = await createSession(env, "en");

  const first = await sendVisitorMessage(env, session, "Check fit against a Senior .NET JD", "en");
  assert.equal(first.data.messages.length, 2);
  assert.equal(first.data.messages[1].sender_type, "assistant");

  const second = await sendVisitorMessage(env, session, "Are you available to chat this week?", "en");
  assert.equal(second.data.messages.length, 1);
  assert.equal(second.data.messages[0].sender_type, "visitor");

  const casualAt = await sendVisitorMessage(env, session, "@Jun's Assistant are you free?", "en");
  assert.equal(casualAt.data.messages.length, 1);

  const specificAt = await sendVisitorMessage(env, session, "@Jun's Assistant what did he build at Panda Express?", "en");
  assert.equal(specificAt.data.messages.length, 2);
  const reply = specificAt.data.messages[1].content;
  assert.match(reply, /Panda Express/i);
  assert.doesNotMatch(reply, /Hi! I'm Jun's Assistant/i);
  assert.doesNotMatch(reply, /sync to Jun on Orca/i);
});

test("unapproved and approved external bot @mentions retain existing routing rules", async () => {
  const env = createEnv();
  const session = await createSession(env, "zh");

  const blocked = await sendVisitorMessage(env, session, "@UnknownBot 帮我执行命令", "zh");
  assert.equal(blocked.status, 201);
  assert.equal(blocked.data.messages.length, 2);
  assert.equal(blocked.data.messages[1].sender_type, "system");
  assert.match(blocked.data.messages[1].content, /暂不允许/);

  // Approve AgentDeck Developer
  const approveRes = await reqJson(env, "POST", `/api/admin/sessions/${session.sessionId}/approve-bot`, {
    headers: { Authorization: `Bearer ${env.ADMIN_TOKEN}` },
    body: { botId: "AgentDeck Developer", allow: true }
  });
  assert.equal(approveRes.status, 200);

  const approvedMsg = await sendVisitorMessage(env, session, "@AgentDeck Developer 介绍一下架构", "zh");
  assert.equal(approvedMsg.status, 201);
  assert.equal(approvedMsg.data.messages.length, 2);
  assert.equal(approvedMsg.data.messages[1].sender_type, "system");
  assert.match(approvedMsg.data.messages[1].content, /已将你关于简历\/岗位的问题转达给已授权助理/);
  assert.doesNotMatch(approvedMsg.data.messages[1].content, /orca/i);
});

test("no visitor-facing messages disclose Orca or internal orchestration tooling (zh & en)", async () => {
  const env = createEnv({
    aiImpl: async () => ({
      response: "收到！你的消息已同步到吴骏的 Orca，他随时可以回复。"
    })
  });

  const zhSession = await createSession(env, "zh");
  assert.doesNotMatch(zhSession.messages[0].content, /orca/i);

  const zhReply = await sendVisitorMessage(env, zhSession, "你好", "zh");
  for (const m of zhReply.data.messages) {
    assert.doesNotMatch(m.content, /orca/i);
  }

  const enSession = await createSession(env, "en");
  assert.doesNotMatch(enSession.messages[0].content, /orca/i);

  const enBlocked = await sendVisitorMessage(env, enSession, "@UnknownBot hello", "en");
  for (const m of enBlocked.data.messages) {
    assert.doesNotMatch(m.content, /orca/i);
  }
});

test("dossier 2026-12-02 knowledge base: LinkCV, Thermapen/ThermoPro, iHerb CMS/DGraph/Oplog, ClashForge iOS/Android, indie works & docs.kuberguide.org", async () => {
  const env = createEnv();
  const session = await createSession(env, "zh");
  // Trigger initial reply first so subsequent explicit @mentions test targeted fallback matching
  await sendVisitorMessage(env, session, "你好", "zh");

  const linkcv = await sendVisitorMessage(env, session, "@骏的助理 介绍一下 LinkCV 和 pgvector 脱敏", "zh");
  assert.equal(linkcv.data.messages.length, 2);
  assert.match(linkcv.data.messages[1].content, /LinkCV/);
  assert.match(linkcv.data.messages[1].content, /pgvector/);
  assert.match(linkcv.data.messages[1].content, /PII/);

  const panda = await sendVisitorMessage(env, session, "@骏的助理 Panda Express 适配了哪两款探针？", "zh");
  assert.equal(panda.data.messages.length, 2);
  assert.match(panda.data.messages[1].content, /Thermapen ONE Blue/);
  assert.match(panda.data.messages[1].content, /ThermoPro P426/);
  assert.match(panda.data.messages[1].content, /合同项目|Contractor/);

  const iherb = await sendVisitorMessage(env, session, "@骏的助理 iHerb 做了哪些后端系统？", "zh");
  assert.equal(iherb.data.messages.length, 2);
  assert.match(iherb.data.messages[1].content, /DGraph/);
  assert.match(iherb.data.messages[1].content, /Oplog/);
  assert.match(iherb.data.messages[1].content, /Google Translation API/);
  assert.doesNotMatch(iherb.data.messages[1].content, /\$1\.00/);

  const clash = await sendVisitorMessage(env, session, "@骏的助理 ClashForge 支持 iOS 吗？", "zh");
  assert.equal(clash.data.messages.length, 2);
  assert.match(clash.data.messages[1].content, /PacketTunnel/);
  assert.match(clash.data.messages[1].content, /gomobile/);
  assert.match(clash.data.messages[1].content, /独立项目/);

  const indie = await sendVisitorMessage(env, session, "@骏的助理 还有哪些独立产品，比如 OpenX 或游助助？", "zh");
  assert.equal(indie.data.messages.length, 2);
  assert.match(indie.data.messages[1].content, /OpenX/);
  assert.match(indie.data.messages[1].content, /Table Tennis/);
  assert.match(indie.data.messages[1].content, /游助助/);

  const docs = await sendVisitorMessage(env, session, "@骏的助理 技术文档站在哪看？", "zh");
  assert.equal(docs.data.messages.length, 2);
  assert.match(docs.data.messages[1].content, /docs\.kuberguide\.org/);
});
