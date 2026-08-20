import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, BrainCircuit, BriefcaseBusiness, Code2, Menu, MessageCircle, MessageSquare, Plus, Sparkles, Trash2, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { api } from "./api";

const STORAGE_KEY = "resume_ai_conversations";

function loadSavedSessions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function AssistantMessage({ content }) {
  const markdown = String(content ?? "")
    .trim()
    .replace(/^```(?:markdown|md)\s*\r?\n([\s\S]*?)\r?\n```$/i, "$1");

  return <div className="markdown">
    <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
  </div>;
}

export default function App() {
  const [initialQuestion, setInitialQuestion] = useState(null);
  if (initialQuestion === null) return <Landing onStart={setInitialQuestion}/>;
  return <Chat initialQuestion={initialQuestion} onBack={() => setInitialQuestion(null)}/>;
}

function Landing({ onStart }) {
  const [question, setQuestion] = useState("");

  function submit(event) {
    event.preventDefault();
    onStart(question.trim());
  }

  return <main className="landing">
    <header className="landing-nav">
      <div className="logo"><span>RESUME</span><b>AI</b></div>
      <button onClick={() => onStart("")}>Open chat <ArrowRight size={16}/></button>
    </header>
    <section className="hero">
      <p className="eyebrow">WELCOME TO SUDHANSHU'S RESUME CHATBOT</p>
      <h1>Meet Sudhanshu.<br/><em>Ask the resume.</em></h1>
      <p className="hero-copy">Explore Sudhanshu Singh Patel's experience, technical skills, AI and backend projects, education, and achievements through a conversational assistant grounded in his resume and verified public work.</p>
      <form className="landing-ask" onSubmit={submit}>
        <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask anything about Sudhanshu's resume…" aria-label="Ask anything about Sudhanshu's resume"/>
        <button disabled={!question.trim()} aria-label="Ask question"><ArrowUp size={20}/></button>
      </form>
      <p className="landing-hint">Try: “Which projects best demonstrate his backend and AI experience?”</p>
    </section>
    <section className="features">
      <article><BriefcaseBusiness/><div><h2>Professional experience</h2><p>Learn about internships, responsibilities, production work, and practical impact.</p></div></article>
      <article><Code2/><div><h2>Projects and skills</h2><p>Explore verified GitHub projects, technologies, architecture, and engineering strengths.</p></div></article>
      <article><BrainCircuit/><div><h2>Resume-grounded answers</h2><p>Get concise recruiter-friendly answers based on Sudhanshu's structured knowledge base.</p></div></article>
    </section>
  </main>;
}

function Chat({ initialQuestion, onBack }) {
  const [sessions, setSessions] = useState(loadSavedSessions);
  const [active, setActive] = useState(() => loadSavedSessions()[0]?.id ?? null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackStatus, setFeedbackStatus] = useState("");
  const [feedbackSucceeded, setFeedbackSucceeded] = useState(false);
  const [feedbackBusy, setFeedbackBusy] = useState(false);
  const end = useRef();
  const initialQuestionSent = useRef(false);

  const messages = sessions.find((session) => session.id === active)?.messages ?? [];

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions)); }, [sessions]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);
  useEffect(() => {
    if (initialQuestion && !initialQuestionSent.current) {
      initialQuestionSent.current = true;
      sendMessage(initialQuestion);
    }
  }, []);

  function open(id) {
    setActive(id);
    setSidebar(false);
  }

  function create() {
    const item = { id: crypto.randomUUID(), title: "New conversation", messages: [] };
    setSessions((current) => [item, ...current]);
    setActive(item.id);
    setSidebar(false);
  }

  function remove(event, id) {
    event.stopPropagation();
    const next = sessions.filter((session) => session.id !== id);
    setSessions(next);
    if (active === id) {
      setActive(next[0]?.id ?? null);
    }
  }

  async function send(event) {
    event.preventDefault();
    const text = input.trim();
    await sendMessage(text);
  }

  async function sendMessage(text) {
    if (!text || busy) return;

    const id = active || crypto.randomUUID();
    const history = active ? messages : [];

    setInput("");
    setActive(id);
    setSessions((current) => {
      const existing = current.find((session) => session.id === id);
      if (!existing) return [{ id, title: text.slice(0, 60), messages: [{ role: "user", content: text }] }, ...current];
      return current.map((session) => session.id === id
        ? { ...session, title: session.title === "New conversation" ? text.slice(0, 60) : session.title, messages: [...session.messages, { role: "user", content: text }] }
        : session);
    });
    setBusy(true);
    try {
      const data = await api.chat(text, history);
      setSessions((current) => current.map((session) => session.id === id
        ? { ...session, messages: [...session.messages, { role: "assistant", content: data.response }] }
        : session));
    } catch (error) {
      setSessions((current) => current.map((session) => session.id === id
        ? { ...session, messages: [...session.messages, { role: "assistant", content: `Error: ${error.message}` }] }
        : session));
    } finally {
      setBusy(false);
    }
  }

  async function submitFeedback(event) {
    event.preventDefault();
    const text = feedback.trim();
    if (feedbackBusy) return;
    if (text.length < 10) {
      setFeedbackSucceeded(false);
      setFeedbackStatus("Please enter at least 10 characters before submitting.");
      return;
    }
    setFeedbackBusy(true);
    setFeedbackStatus("");
    setFeedbackSucceeded(false);
    try {
      const result = await api.feedback(text);
      setFeedback("");
      setFeedbackSucceeded(true);
      setFeedbackStatus(result.message);
    } catch (error) {
      setFeedbackSucceeded(false);
      setFeedbackStatus(error.message);
    } finally {
      setFeedbackBusy(false);
    }
  }

  return <div className="app">
    <div className={`overlay ${sidebar ? "show" : ""}`} onClick={() => setSidebar(false)}/>
    <aside className={sidebar ? "open" : ""}>
      <div className="logo"><span>RESUME</span><b>AI</b><button className="mobile-close" onClick={() => setSidebar(false)}><X/></button></div>
      <button className="new-chat" onClick={create}><Plus size={17}/> New conversation</button>
      <p className="section-label">CONVERSATIONS</p>
      <nav>{sessions.map((item) => <button className={active === item.id ? "active" : ""} onClick={() => open(item.id)} key={item.id}><MessageSquare size={15}/><span>{item.title}</span><Trash2 className="trash" size={14} onClick={(event) => remove(event, item.id)}/></button>)}</nav>
      <div className="profile"><div className="avatar">AI</div><div><strong>Resume Assistant</strong><small>Anonymous session</small></div></div>
    </aside>
    <main className="chat">
      <header><button className="menu" onClick={() => setSidebar(true)}><Menu/></button><button className="back-home" onClick={onBack}><ArrowLeft size={16}/> Home</button><div><strong>Resume Assistant</strong><span><i/> Online</span></div></header>
      <section className={`messages ${messages.length ? "" : "empty"}`}>
        {messages.length === 0 && <div className="welcome"><div className="mark"><Sparkles size={20}/></div><h1>What would you like to know?</h1><p>Ask about experience, projects, skills, or background.</p><div className="suggestions">{["Summarize the experience", "What are the strongest skills?", "Tell me about the projects"].map((suggestion) => <button key={suggestion} onClick={() => setInput(suggestion)}>{suggestion}</button>)}</div></div>}
        {messages.map((message, index) => <article className={message.role} key={index}><span>{message.role === "user" ? "YOU" : "AI"}</span>{message.role === "assistant" ? <AssistantMessage content={message.content}/> : <p>{message.content}</p>}</article>)}
        {busy && <article className="assistant"><span>AI</span><div className="typing"><i/><i/><i/></div></article>}
        <div ref={end}/>
      </section>
      <form className="composer" onSubmit={send}><div><textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form.requestSubmit(); } }} placeholder="Ask anything about the resume…" rows="1"/><button disabled={!input.trim() || busy}><ArrowUp size={19}/></button></div><small>AI can make mistakes. Verify important information.</small></form>
    </main>
    <button className="feedback-button" onClick={() => { setFeedbackOpen(true); setFeedbackStatus(""); setFeedbackSucceeded(false); }}><MessageCircle size={18}/> Feedback</button>
    {feedbackOpen && <div className="feedback-overlay" onClick={() => setFeedbackOpen(false)}>
      <section className="feedback-card" onClick={(event) => event.stopPropagation()}>
        <button className="feedback-close" onClick={() => setFeedbackOpen(false)} aria-label="Close feedback form"><X size={18}/></button>
        <p className="eyebrow">RECRUITER FEEDBACK</p>
        <h2>Help me improve.</h2>
        <p>Please share your honest feedback about my profile and what I should improve in my skills, projects, resume, or professional presentation.</p>
        <form onSubmit={submitFeedback}>
          <label htmlFor="feedback">Your feedback</label>
          <textarea id="feedback" value={feedback} onChange={(event) => { setFeedback(event.target.value); setFeedbackStatus(""); setFeedbackSucceeded(false); }} placeholder="What stood out, and where can I improve?" rows="7" maxLength="4000" required/>
          <small className="feedback-count">Minimum 10 characters · {feedback.length}/4000</small>
          {feedbackStatus && <p className={`feedback-status ${feedbackSucceeded ? "success" : "error"}`} role="status">{feedbackStatus}</p>}
          <button className="primary" disabled={feedbackBusy}>{feedbackBusy ? "Submitting…" : "Submit feedback"}</button>
        </form>
      </section>
    </div>}
  </div>;
}
