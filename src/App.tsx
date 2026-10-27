import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, CircleHelp, History, Loader2, Send, ShieldCheck, Stethoscope, Trash2, X } from "lucide-react";
import { createAiClient } from "./ai/client";
import pipGif from "./pip.gif";
import houseLogo from "./house_250x250.svg";
import "./pipboy.css";
import type { AgentResult, ConversationTurn, HistoryItem } from "./types";

const examples = ["Боль в груди после нагрузки", "Кашель уже 3 недели", "Головные боли и шум в ушах"];
const HISTORY_KEY = "medical-helper-history-v2";
const MAX_HISTORY = 100;
const TOKEN_KEY = "medical-helper-token";
type Account = { id: string; email: string };

async function accountRequest(path: string, token: string, body?: unknown, method = "GET") {
  const response = await fetch(path, { method, headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Ошибка запроса аккаунта.");
  return data;
}

function readHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const value = raw ? JSON.parse(raw) : [];
    return Array.isArray(value) ? value.slice(-MAX_HISTORY) : [];
  } catch { return []; }
}

function urgencyLabel(value: AgentResult["urgency"]) {
  if (value === "urgent") return "Нужна срочная оценка";
  if (value === "soon") return "Желательно обратиться в ближайшее время";
  return "Плановая консультация";
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function assistantText(result: AgentResult) {
  return result.summary;
}

function makeTurn(role: ConversationTurn["role"], content: string, result?: AgentResult, categoryLabels?: string[]): ConversationTurn {
  return { id: crypto.randomUUID(), role, content, result, categoryLabels, createdAt: new Date().toISOString() };
}

export default function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ConversationTurn[]>([]);
  const [result, setResult] = useState<AgentResult | null>(null);
  const [classifying, setClassifying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>(readHistory);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [account, setAccount] = useState<Account | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const scrollToChatAfterHistoryOpen = useRef(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const client = useMemo(() => createAiClient(), []);

  useEffect(() => {
    if (!scrollToChatAfterHistoryOpen.current) return;
    scrollToChatAfterHistoryOpen.current = false;
    // Wait for the archive panel to close and the selected conversation to render.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const target = document.querySelector(".chat") || document.querySelector(".composer");
      if (!target) return;
      const top = target.getBoundingClientRect().top + window.scrollY - 24;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }));
  }, [messages]);

  useEffect(() => {
    if (!token) { setAccount(null); setHistory([]); return; }
    let cancelled = false;
    accountRequest("/api/auth/me", token).then(async data => {
      if (cancelled) return;
      setAccount(data.user);
      const chats = await accountRequest("/api/chats", token);
      if (!cancelled) setHistory((chats.chats || []).map((item: HistoryItem) => ({ ...item, id: String(item.id) })));
    }).catch(() => { if (!cancelled) { localStorage.removeItem(TOKEN_KEY); setToken(""); setAccount(null); setHistory([]); } });
    return () => { cancelled = true; };
  }, [token]);

  async function authenticate() {
    setAuthBusy(true); setAuthError("");
    try {
      const data = await accountRequest(`/api/auth/${authMode === "register" ? "register" : "login"}`, "", { email: authEmail, password: authPassword }, "POST");
      localStorage.setItem(TOKEN_KEY, data.token); setToken(data.token); setAccount(data.user); setAuthPassword(""); setAccountOpen(false);
    } catch (err) { setAuthError(err instanceof Error ? err.message : "Не удалось выполнить вход."); }
    finally { setAuthBusy(false); }
  }

  function logout() { localStorage.removeItem(TOKEN_KEY); setToken(""); setAccount(null); setHistory([]); setActiveHistoryId(null); setMessages([]); setResult(null); setAccountOpen(false); }

  async function persistConversation(nextMessages: ConversationTurn[], existingId: string | null) {
    if (!token || nextMessages.length === 0) return existingId;
    const firstUser = nextMessages.find(message => message.role === "user");
    const title = firstUser?.content.slice(0, 70) || "Медицинский диалог";
    const data = await accountRequest(existingId ? `/api/chats/${existingId}` : "/api/chats", token, { title, messages: nextMessages }, existingId ? "PUT" : "POST");
    const saved: HistoryItem = { ...data.chat, id: String(data.chat.id), messages: nextMessages };
    setHistory(previous => [saved, ...previous.filter(item => item.id !== saved.id)].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)));
    setActiveHistoryId(saved.id);
    return saved.id;
  }

  async function submit() {
    const query = input.trim();
    if (!query || loading) return;
    setLoading(true);
    setError("");
    setInput("");
    try {
      setClassifying(true);
      let categoryResult: { labels: string[]; disclaimer: string; saved?: boolean } | null = null;
      try {
        const categoryResponse = await fetch("/api/classify", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) }, body: JSON.stringify({ text: query }) });
        const categoryData = await categoryResponse.json().catch(() => ({}));
        if (categoryResponse.ok) categoryResult = categoryData;
      } catch { /* Classification is auxiliary; the main assistant can still respond. */ }
      setClassifying(false);
      const analysis = await client.analyze(query, messages);
      const userTurn = makeTurn("user", query);
      const assistantTurn = makeTurn("assistant", assistantText(analysis), analysis, categoryResult?.labels || []);
      const nextMessages = [...messages, userTurn, assistantTurn];
      setMessages(nextMessages);
      setResult(analysis);

      if (token) {
        try { await persistConversation(nextMessages, activeHistoryId); }
        catch (saveError) { setError(saveError instanceof Error ? `Ответ получен, но не удалось сохранить историю: ${saveError.message}` : "Ответ получен, но не удалось сохранить историю."); }
      }

      if (activeHistoryId && !token) {
        const now = new Date().toISOString();
        const currentHistory = history.find(item => item.id === activeHistoryId);
        if (currentHistory) {
          const updatedItem: HistoryItem = {
            ...currentHistory,
            messages: nextMessages,
            updatedAt: now
          };
          const nextHistory = history.map(item => item.id === activeHistoryId ? updatedItem : item);
          localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
          setHistory(nextHistory);
        }
      }
    } catch (err) {
      setInput(query);
      setError(err instanceof Error ? err.message : "Не удалось получить ответ от медицинского API.");
    } finally {
      setLoading(false);
    }
  }

  function startNewChat() {
    setMessages([]);
    setResult(null);
    setInput("");
    setError("");
    setActiveHistoryId(null);
    setHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openHistory(item: HistoryItem) {
    scrollToChatAfterHistoryOpen.current = true;
    setMessages(item.messages || []);
    const lastAssistant = [...(item.messages || [])].reverse().find(message => message.role === "assistant" && message.result);
    setResult(lastAssistant?.result || null);
    setActiveHistoryId(item.id);
    setInput("");
    setError("");
    setHistoryOpen(false);
  }

  async function clearHistory() {
    if (!token) { localStorage.removeItem(HISTORY_KEY); setHistory([]); setActiveHistoryId(null); return; }
    try { await accountRequest("/api/chats", token, undefined, "DELETE"); setHistory([]); setActiveHistoryId(null); }
    catch (err) { setError(err instanceof Error ? err.message : "Не удалось очистить историю."); }
  }

  function useQuestion(question: string) {
    setInput(previous => previous ? `${previous}\n${question}: ` : `${question}: `);
    document.getElementById("chat-input")?.focus();
  }

  return (
    <main className="app pipboy">


      <nav className="pipboy-console-menu" aria-label="Меню PIP-OS">
        <span className="console-prompt">C:\MEDICAL&gt;</span>
        <button onClick={startNewChat}><span className="menu-index">01</span> НОВЫЙ ДИАЛОГ</button>
        <button onClick={() => account ? setHistoryOpen(true) : setAccountOpen(true)}><span className="menu-index">02</span> АРХИВ</button>
        <button onClick={() => setAccountOpen(true)}><span className="menu-index">03</span> ПРОФИЛЬ</button>
        <span className="console-ready"><i /> SYSTEM READY<span className="console-cursor">_</span></span>
      </nav>

      {accountOpen && <div className="history-overlay" onClick={() => setAccountOpen(false)}><aside className="history-panel account-panel" onClick={e => e.stopPropagation()}><div className="history-title"><div><h2>{account ? "Ваш аккаунт" : authMode === "login" ? "Вход в аккаунт" : "Создать аккаунт"}</h2><p>История диалогов синхронизируется с вашим аккаунтом.</p></div><button className="icon-button" onClick={() => setAccountOpen(false)}><X size={20}/></button></div>{account ? <div className="account-content"><div className="account-email">{account.email}</div><p>Ваши медицинские диалоги сохраняются в базе данных и доступны после входа с другого устройства.</p><button className="clear-history" onClick={logout}>Выйти из аккаунта</button></div> : <form className="auth-form" onSubmit={e => { e.preventDefault(); authenticate(); }}><label>Email<input type="email" autoComplete="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} required maxLength={254} placeholder="you@example.com"/></label><label>Пароль<input type="password" autoComplete={authMode === "register" ? "new-password" : "current-password"} value={authPassword} onChange={e => setAuthPassword(e.target.value)} required minLength={authMode === "register" ? 8 : 1} maxLength={128} placeholder={authMode === "register" ? "Не менее 8 символов" : "Ваш пароль"}/></label>{authError && <div className="error">{authError}</div>}<button className="primary auth-submit" disabled={authBusy}>{authBusy ? "Подождите…" : authMode === "register" ? "Создать аккаунт" : "Войти"}</button><button type="button" className="auth-switch" onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setAuthError(""); }}>{authMode === "login" ? "Нет аккаунта? Зарегистрироваться" : "Уже есть аккаунт? Войти"}</button></form>}</aside></div>}

      {historyOpen && <div className="history-overlay" onClick={() => setHistoryOpen(false)}>
        <aside className="history-panel" onClick={e => e.stopPropagation()}>
          <div className="history-title"><div><h2>История чатов</h2><p>{account ? "Ваши диалоги доступны в аккаунте на разных устройствах." : "Войдите в аккаунт, чтобы синхронизировать историю."}</p></div><button className="icon-button" onClick={() => setHistoryOpen(false)}><X size={20}/></button></div>
          {history.length === 0 ? <div className="history-empty"><History size={34}/><p>История пока пустая</p><span>{account ? "После первого ответа новый диалог сохраняется автоматически." : "Войдите в аккаунт, чтобы сохранять историю автоматически."}</span></div> : <>
            <div className="history-list">{history.map(item => <button className="history-item" key={item.id} onClick={() => openHistory(item)}>
              <strong>{item.title}</strong><span>{item.messages.filter(message => message.role === "user").length} сообщений пользователя</span><small>{formatDate(item.updatedAt)}</small>
            </button>)}</div>
            <button className="clear-history" onClick={clearHistory}><Trash2 size={16}/> Очистить историю</button>
          </>}
        </aside>
      </div>}

      <section className="hero">
        <h1>Разберитесь, <span>к какому врачу</span> обратиться</h1>
        <p>Начните с симптомов или диагноза, а затем продолжайте диалог. Бот учитывает предыдущие сообщения и ответы на вопросы из «Что уточнить».</p>
        <button className="primary start-work-button" onClick={() => {
          const target = document.querySelector(".composer");
          if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 24, behavior: "smooth" });
          document.getElementById("chat-input")?.focus({ preventScroll: true });
        }}>Начать работу <ArrowRight size={17}/></button>
        <div className="eyebrow pipboy-eyebrow"><img src={pipGif} alt="Pip-Boy" /></div>
      </section>

      <section className="workspace">
        {messages.length === 0 && <div className="welcome card">
          <div className="welcome-icon"><img className="house-logo" src={houseLogo} alt="Medical Helper" /></div>
          <div><strong>Опишите, что вас беспокоит, доктор H.O.U.S.E. поможет вам</strong><p>После первого ответа можно продолжить разговор — дополнительная информация не потеряется.</p></div>
        </div>}

        {messages.length > 0 && <section className="chat">
          {messages.map(message => message.role === "user" ? (
            <div className="message user-message" key={message.id}><div className="avatar user-avatar">Вы</div><div className="bubble user-bubble">{message.content}</div></div>
          ) : (
            <div className="message assistant-message" key={message.id}><div className="avatar bot-avatar"><img className="house-logo" src={houseLogo} alt="Medical Helper" /></div><div className="assistant-body">
              <div className="bubble assistant-bubble">{message.result ? renderAssistant(message.result, useQuestion, message.categoryLabels || []) : message.content}</div>
            </div></div>
          ))}
          {loading && <div className="message assistant-message"><div className="avatar bot-avatar"><img className="house-logo" src={houseLogo} alt="Medical Helper" /></div><div className="typing"><span/><span/><span/></div></div>}
        </section>}

        <div className="composer card">
          <div className="composer-label"><span>{messages.length ? "Продолжить диалог" : "Что вас беспокоит?"}</span>{messages.length > 0 && <small>Бот помнит текущий диалог</small>}</div>
          <textarea id="chat-input" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit(); } }} placeholder={messages.length ? "Например: «Боль появилась вчера и усиливается после еды»" : "Например: «Мне написали в заключении: хронический гастрит. Часто болит желудок после еды. К кому лучше записаться?»"} />
          {messages.length === 0 && <div className="examples">{examples.map(x => <button key={x} onClick={() => setInput(x)}>{x}</button>)}</div>}
          {classifying && <div className="classification-status"><Loader2 className="spin" size={15}/> Определяем тему обращения…</div>}
          <div className="composer-bottom"><span>Ctrl + Enter для отправки</span><button className="primary send-button" disabled={!input.trim() || loading} onClick={submit}>{loading ? <><Loader2 className="spin" size={18}/> Думаю…</> : <>Отправить <Send size={17}/></>}</button></div>
        </div>

        <aside className="notice"><AlertTriangle size={20}/><div><strong>Важно</strong><p>AI может ошибаться и не способен поставить диагноз. Не используйте результат для самостоятельного лечения. При выраженных или внезапных симптомах обращайтесь за медицинской помощью.</p></div></aside>
        {error && <div className="error"><strong>Ошибка API</strong><span>{error}</span></div>}

        
        {result && result.emergencyWarning && <div className="emergency standalone-emergency"><AlertTriangle/><span>{result.emergencyWarning}</span></div>}
      </section>
      <footer>Medical Helper · Не является медицинским диагностическим сервисом</footer>
    </main>
  );
}

function renderAssistant(result: AgentResult, onQuestion: (question: string) => void, categoryLabels: string[] = []) {
  return <div className="answer">
    <div className="answer-top"><span className={`urgency ${result.urgency}`}>{urgencyLabel(result.urgency)}</span>{categoryLabels.length > 0 && <div className="answer-categories" aria-label="Категория обращения">{categoryLabels.map(label => <span className="answer-category" key={label}>{label}</span>)}</div>}</div>
    <p className="answer-summary">{result.summary}</p>
    <div className="answer-grid">
      <div><h3>Что стоит обсудить с врачом</h3>{result.possibleConditions.map(x => <div className="item" key={x}><span>•</span>{x}</div>)}</div>
      <div><h3>К каким специалистам</h3>{result.specialists.map(x => <div className="specialist" key={x.name}><div className="specialist-icon"><Stethoscope size={17}/></div><div><strong>{x.name}</strong><p>{x.reason}</p></div></div>)}</div>
    </div>
    {result.questions.length > 0 && <div className="questions"><h3><CircleHelp size={17}/> Что уточнить</h3><p className="questions-hint">Ответьте на эти вопросы следующим сообщением — бот учтёт ответы в продолжении диалога.</p>{result.questions.map((x, i) => <button key={x} onClick={() => onQuestion(x)}><b>{i + 1}</b><span>{x}</span><ArrowRight size={15}/></button>)}</div>}
    {result.disclaimer && <div className="disclaimer"><ShieldCheck size={18}/><span>{result.disclaimer}</span></div>}
  </div>;
}
