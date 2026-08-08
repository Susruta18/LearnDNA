import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Plus, BookOpen, Zap, Brain, Code, MessageSquare } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../../store/authStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const suggestions = [
  { icon: Code, text: 'Explain async/await with examples', mode: 'tutor' },
  { icon: Brain, text: 'Quiz me on React hooks', mode: 'quiz' },
  { icon: BookOpen, text: 'Summarize the main concepts of machine learning', mode: 'summary' },
  { icon: Zap, text: 'What career path is best for a self-taught developer?', mode: 'career' },
];

interface Message { role: 'user' | 'assistant'; content: string; timestamp: Date; }

export default function AITutorPage() {
  const { token } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "👋 Hi! I'm your AI Tutor powered by LearnDNA. I can help you understand concepts, generate quizzes, summarize content, and guide your career. What would you like to learn today?", timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [mode, setMode] = useState<'tutor' | 'career' | 'quiz' | 'summary'>('tutor');
  const bottomRef = useRef<HTMLDivElement>(null);

  const [savedSessions, setSavedSessions] = useState<any[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);

  const fetchSessions = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/ai/sessions`, { headers: { Authorization: `Bearer ${token}` } });
      setSavedSessions(data.sessions || []);
    } catch (err) {
      console.error('Failed to load chat history');
    } finally {
      setSessionsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const loadSession = (session: any) => {
    setSessionId(session._id);
    setMode(session.mode || 'tutor');
    setMessages(session.messages || []);
  };

  const startNewChat = () => {
    setSessionId(null);
    setMode('tutor');
    setMessages([{ role: 'assistant', content: "👋 Hi! I'm your AI Tutor powered by LearnDNA. I can help you understand concepts, generate quizzes, summarize content, and guide your career. What would you like to learn today?", timestamp: new Date() }]);
  };

  const offlineResponses: Record<string, string> = {
    tutor: "🤖 **AI Tutor is in offline mode**\n\nI'm running locally without a backend connection right now. To enable full AI responses:\n\n1. Add your `GROQ_API_KEY` to `server/.env`\n2. Start the backend: `cd server && npm run dev`\n\n**In the meantime**, here's what I know about your question:\n\nAsync/await is syntactic sugar over Promises in JavaScript. It makes asynchronous code look synchronous:\n\n```javascript\n// Old way (Promises)\nfetch('/api/data')\n  .then(res => res.json())\n  .then(data => console.log(data))\n  .catch(err => console.error(err));\n\n// Modern way (async/await)\nasync function getData() {\n  try {\n    const res = await fetch('/api/data');\n    const data = await res.json();\n    console.log(data);\n  } catch (err) {\n    console.error(err);\n  }\n}\n```\n\nThe `await` keyword pauses execution inside an `async` function until the Promise resolves.",
    career: "💼 **Career Coach is in offline mode**\n\nConnect the backend with a Groq/OpenAI API key to get personalized career advice.\n\n**Demo tip**: For a self-taught developer, I recommend focusing on: building 3 strong portfolio projects, contributing to open source, and targeting companies that value skills over degrees.",
    quiz: "📝 **Quiz Generator is in offline mode**\n\nConnect the backend with a Groq/OpenAI API key to generate AI quizzes.\n\n**Demo quiz question:**\nWhat does the `useState` hook return in React?\n- A) A value only\n- B) A setter function only\n- **C) An array with [value, setter] ✅**\n- D) An object with {value, setter}",
    summary: "📋 **AI Summary is in offline mode**\n\nConnect the backend with a Groq/OpenAI API key to summarize content.\n\n**Quick tip**: To get AI features working, add `GROQ_API_KEY=your-key` to `server/.env`.",
  };

  const sendMessage = async (text?: string) => {
    const content = text || input.trim();
    if (!content || loading) return;
    setInput('');
    const userMsg: Message = { role: 'user', content, timestamp: new Date() };
    setMessages(m => [...m, userMsg]);
    setLoading(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/ai/chat`, { message: content, sessionId, mode }, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      setSessionId(data.sessionId);
      setMessages(m => [...m, { role: 'assistant', content: data.response, timestamp: new Date() }]);
      
      // Update session list if new
      if (!sessionId && data.session) {
        setSavedSessions(prev => [data.session, ...prev]);
      }
    } catch (err: any) {
      const isNetworkError = !err.response || err.code === 'ECONNABORTED' || err.code === 'ERR_NETWORK';
      const fallback = isNetworkError
        ? offlineResponses[mode] || offlineResponses.tutor
        : `❌ ${err.response?.data?.error || 'AI service error. Please check your API key configuration in server/.env'}`;
      setMessages(m => [...m, { role: 'assistant', content: fallback, timestamp: new Date() }]);
    }
    setLoading(false);
  };


  const modeColors: Record<string, string> = { tutor: '#8B5CF6', career: '#06B6D4', quiz: '#F59E0B', summary: '#10B981' };

  return (
    <div style={{ height: 'calc(100vh - 128px)', display: 'flex', gap: 16 }}>
      {/* Sidebar */}
      <div style={{ width: 260, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button className="btn btn-primary w-full" onClick={startNewChat} style={{ gap: 6, flexShrink: 0 }}>
          <Plus size={14} /> New Chat
        </button>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '12px 4px 4px' }}>
            Recent Sessions
          </div>
          {sessionsLoading ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
          ) : savedSessions.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>No recent chats.</div>
          ) : savedSessions.map(session => (
            <motion.div key={session._id} onClick={() => loadSession(session)} whileHover={{ x: 3 }}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', cursor: 'pointer', border: '1px solid', transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', gap: 12,
                borderColor: sessionId === session._id ? 'var(--primary)' : 'transparent',
                background: sessionId === session._id ? 'hsla(258,90%,66%,0.1)' : 'var(--surface)' }}>
              <MessageSquare size={16} style={{ color: modeColors[session.mode] || 'var(--text-muted)', flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {session.sessionTitle || 'New Chat'}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {new Date(session.updatedAt).toLocaleDateString()}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Chat Container */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, background: 'var(--surface-2)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>🤖 AI Tutor</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Personalized explanations and guidance</p>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['tutor', 'career', 'quiz', 'summary'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)}
                style={{
                  padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600,
                  cursor: 'pointer', border: '1px solid', transition: 'all 0.2s',
                  borderColor: mode === m ? modeColors[m] : 'var(--border)',
                  background: mode === m ? `${modeColors[m]}20` : 'transparent',
                  color: mode === m ? modeColors[m] : 'var(--text-muted)',
                }}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 20, padding: 24 }}>
          {messages.map((msg, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', gap: 12, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              {msg.role === 'assistant' && (
                <div style={{ width: 36, height: 36, background: 'var(--gradient-primary)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 4 }}>
                  <Bot size={18} color="white" />
                </div>
              )}
              <div style={{
                maxWidth: '75%', padding: '16px 20px', borderRadius: msg.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                background: msg.role === 'user' ? 'var(--gradient-primary)' : 'var(--surface)',
                border: msg.role === 'assistant' ? '1px solid var(--border)' : 'none',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                fontSize: '0.95rem', lineHeight: 1.6,
              }}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}
                  components={{
                    code: ({ children, className }) => className ? (
                      <pre style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '12px', overflowX: 'auto', fontSize: '0.85rem', fontFamily: 'var(--font-mono)', border: '1px solid var(--border)', margin: '12px 0' }}>
                        <code>{children}</code>
                      </pre>
                    ) : (
                      <code style={{ background: 'rgba(139,92,246,0.2)', padding: '2px 6px', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: '0.85em', color: 'var(--primary-light)' }}>{children}</code>
                    ),
                    p: ({ children }) => <p style={{ marginBottom: 12, marginTop: 0, '&:last-child': { marginBottom: 0 } } as any}>{children}</p>,
                    ul: ({ children }) => <ul style={{ paddingLeft: 24, marginBottom: 12 }}>{children}</ul>,
                    li: ({ children }) => <li style={{ marginBottom: 6 }}>{children}</li>,
                  }}>
                  {msg.content}
                </ReactMarkdown>
              </div>
              {msg.role === 'user' && (
                <div style={{ width: 36, height: 36, background: 'var(--surface-3)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 4, border: '1px solid var(--border)' }}>
                  <User size={18} />
                </div>
              )}
            </motion.div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ width: 36, height: 36, background: 'var(--gradient-primary)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bot size={18} color="white" />
              </div>
              <div style={{ padding: '16px 20px', background: 'var(--surface)', borderRadius: '20px 20px 20px 4px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  {[0, 1, 2].map(i => <div key={i} className="animate-pulse" style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', animationDelay: `${i * 0.15}s` }} />)}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions (only show when empty-ish) */}
        {messages.length <= 1 && (
          <div style={{ display: 'flex', gap: 8, padding: '0 24px', marginBottom: 16, flexWrap: 'wrap' }}>
            {suggestions.map(({ icon: Icon, text, mode: m }) => (
              <button key={text} onClick={() => { setMode(m as any); sendMessage(text); }}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', cursor: 'pointer', color: 'var(--text-secondary)', transition: 'all 0.2s', fontWeight: 500 }}
                onMouseEnter={e => { (e.currentTarget as any).style.borderColor = 'var(--primary)'; (e.currentTarget as any).style.color = 'var(--primary-light)'; }}
                onMouseLeave={e => { (e.currentTarget as any).style.borderColor = 'var(--border)'; (e.currentTarget as any).style.color = 'var(--text-secondary)'; }}>
                <Icon size={14} /> {text}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{ padding: 24, borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', background: 'var(--surface-2)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '12px 16px', transition: 'border-color 0.2s' }}
               onFocus={e => e.currentTarget.style.borderColor = 'var(--primary)'}
               onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}>
            <button className="btn btn-ghost btn-icon btn-sm" style={{ padding: 8 }}>
              <Plus size={20} />
            </button>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder={`Ask anything in ${mode} mode... (Enter to send, Shift+Enter for newline)`}
              rows={1}
              style={{
                flex: 1, background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)',
                fontSize: '0.95rem', resize: 'none', fontFamily: 'var(--font-body)', lineHeight: 1.5,
                maxHeight: 150, overflowY: 'auto', padding: '6px 0'
              }}
            />
            <motion.button
              className="btn btn-primary btn-icon"
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{ flexShrink: 0, padding: 12, borderRadius: 12 }}
            >
              <Send size={18} />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
