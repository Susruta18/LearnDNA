import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Sparkles, BookOpen, CheckCircle, XCircle, Clock, Trophy, HelpCircle } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface Question { question: string; type: string; options: string[]; correctAnswer: string; explanation: string; points: number; difficulty: string; }
interface Quiz { _id?: string; title: string; topic?: string; questions: Question[]; bestScore?: number; totalAttempts?: number; }

export default function QuizPage() {
  const { token } = useAuthStore();
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [count, setCount] = useState(5);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [generating, setGenerating] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<'setup' | 'quiz' | 'result'>('setup');
  const [startTime, setStartTime] = useState<number>(Date.now());

  const [savedQuizzes, setSavedQuizzes] = useState<Quiz[]>([]);
  const [quizzesLoading, setQuizzesLoading] = useState(true);

  const fetchQuizzes = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/quizzes/me`, { headers: { Authorization: `Bearer ${token}` } });
      setSavedQuizzes(data.quizzes || []);
    } catch (err) {
      console.error('Failed to load quizzes');
    } finally {
      setQuizzesLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchQuizzes(); }, [fetchQuizzes]);

  const loadQuiz = (q: Quiz) => {
    setQuiz(q);
    setTopic(q.topic || q.title);
    setPhase('quiz');
    setCurrentQ(0);
    setAnswers([]);
    setSelected(null);
    setScore(0);
    setStartTime(Date.now());
  };

  const generateQuiz = async () => {
    if (!topic.trim()) { toast.error('Enter a topic first'); return; }
    setGenerating(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/ai/quiz/generate`, { topic, difficulty, count }, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      if (data.quiz?.questions?.length) {
        let generatedQuiz = data.quiz;
        // Save to DB
        try {
          const saveRes = await axios.post(`${API_URL}/api/quizzes`, {
            title: generatedQuiz.title || `${topic} Quiz`,
            topic,
            questions: generatedQuiz.questions,
          }, { headers: { Authorization: `Bearer ${token}` } });
          generatedQuiz = saveRes.data.quiz;
          setSavedQuizzes(prev => [generatedQuiz, ...prev]);
        } catch (saveErr) {
          console.error("Could not save generated quiz to DB", saveErr);
        }
        
        loadQuiz(generatedQuiz);
      } else { toast.error('Failed to generate quiz. Try again.'); }
    } catch (err: any) {
      const isNetworkError = !err.response || err.code === 'ECONNABORTED' || err.code === 'ERR_NETWORK';
      if (isNetworkError) {
        toast('Running in offline demo mode — showing a sample quiz', { icon: '🎓' });
        loadQuiz({
          title: `${topic} — Demo Quiz`,
          topic,
          questions: [
            { question: `What is the main purpose of ${topic}?`, type: 'mcq', options: ['To make code faster', 'To organize and structure programs', 'To replace databases', 'To style web pages'], correctAnswer: 'To organize and structure programs', explanation: `${topic} helps developers write cleaner, more maintainable code.`, points: 10, difficulty: 'medium' },
            { question: `Which of the following is a core concept of ${topic}?`, type: 'mcq', options: ['Abstraction', 'Random execution', 'Manual memory corruption', 'Global variables only'], correctAnswer: 'Abstraction', explanation: 'Abstraction is a fundamental concept that hides complexity and exposes only necessary details.', points: 10, difficulty: 'medium' },
            { question: `${topic} was designed primarily for what kind of development?`, type: 'mcq', options: ['Hardware engineering', 'Software development', 'Electrical circuits', 'Biology research'], correctAnswer: 'Software development', explanation: `${topic} is used in software development to solve real-world problems efficiently.`, points: 10, difficulty: 'medium' },
          ].slice(0, count),
        });
        return;
      }
      toast.error('Quiz generation failed. Check API configuration.');
    } finally {
      setGenerating(false);
    }
  };

  const submitAttempt = async (finalScore: number, finalAnswers: string[]) => {
    if (!quiz?._id) return;
    try {
      await axios.post(`${API_URL}/api/quizzes/${quiz._id}/attempt`, {
        answers: finalAnswers.map((ans, i) => ({ questionIndex: i, answer: ans })),
        timeTaken: Math.floor((Date.now() - startTime) / 1000)
      }, { headers: { Authorization: `Bearer ${token}` } });
      // Refresh to get updated stats
      fetchQuizzes();
    } catch (err) {
      console.error('Failed to save attempt', err);
    }
  };

  const handleAnswer = (answer: string) => {
    if (selected) return;
    setSelected(answer);
    const correct = answer === quiz!.questions[currentQ].correctAnswer;
    let newScore = score;
    if (correct) {
      newScore = score + quiz!.questions[currentQ].points;
      setScore(newScore);
    }
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);
    
    setTimeout(() => {
      if (currentQ < quiz!.questions.length - 1) {
        setCurrentQ(q => q + 1);
        setSelected(null);
      } else {
        setPhase('result');
        submitAttempt(newScore, newAnswers);
      }
    }, 1500);
  };

  const q = quiz?.questions[currentQ];
  const totalPoints = quiz?.questions.reduce((a, q) => a + (q.points || 10), 0) || 0;
  const percentage = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0;

  return (
    <div style={{ height: 'calc(100vh - 128px)', display: 'flex', gap: 16 }}>
      {/* Sidebar */}
      <div style={{ width: 260, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button className="btn btn-primary w-full" onClick={() => { setPhase('setup'); setQuiz(null); setTopic(''); }} style={{ gap: 6, flexShrink: 0 }}>
          <Plus size={14} /> New Quiz
        </button>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '12px 4px 4px' }}>
            My Quizzes
          </div>
          {quizzesLoading ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
          ) : savedQuizzes.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>No saved quizzes.</div>
          ) : savedQuizzes.map(q => (
            <motion.div key={q._id} onClick={() => loadQuiz(q)} whileHover={{ x: 3 }}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', cursor: 'pointer', border: '1px solid', transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', gap: 12,
                borderColor: quiz?._id === q._id ? 'var(--primary)' : 'transparent',
                background: quiz?._id === q._id ? 'hsla(258,90%,66%,0.1)' : 'var(--surface)' }}>
              <HelpCircle size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {q.title}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{q.questions.length} Qs</span>
                  {q.bestScore !== undefined && <span>Best: {q.bestScore} pts</span>}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px' }}>
        {phase === 'setup' && (
          <div>
            <div className="page-header" style={{ marginTop: 0 }}>
              <h1 className="page-title">📝 AI Quiz Generator</h1>
              <p className="page-subtitle">Generate intelligent quizzes on any topic in seconds</p>
            </div>
            <div style={{ maxWidth: 600, margin: '0 auto' }}>
              <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className="input-group">
                    <label className="input-label">Topic or Subject</label>
                    <input className="input" placeholder="e.g. React Hooks, Machine Learning, JavaScript Closures..." value={topic} onChange={e => setTopic(e.target.value)} onKeyDown={e => e.key === 'Enter' && generateQuiz()} />
                  </div>
                  <div>
                    <label className="input-label" style={{ display: 'block', marginBottom: 10 }}>Difficulty</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {(['easy', 'medium', 'hard'] as const).map(d => (
                        <button key={d} onClick={() => setDifficulty(d)}
                          style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', transition: 'all 0.2s', textTransform: 'capitalize',
                            borderColor: difficulty === d ? { easy: 'var(--success)', medium: 'var(--warning)', hard: 'var(--danger)' }[d] : 'var(--border)',
                            background: difficulty === d ? { easy: 'hsla(152,69%,46%,0.2)', medium: 'hsla(38,96%,56%,0.2)', hard: 'hsla(4,85%,60%,0.2)' }[d] : 'var(--surface-2)',
                            color: difficulty === d ? { easy: 'hsl(152,69%,60%)', medium: 'hsl(38,96%,70%)', hard: 'hsl(4,85%,75%)' }[d] : 'var(--text-secondary)',
                          }}>{d}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="input-label" style={{ display: 'block', marginBottom: 10 }}>Number of Questions: {count}</label>
                    <input type="range" min={3} max={15} value={count} onChange={e => setCount(parseInt(e.target.value))}
                      style={{ width: '100%', accentColor: 'var(--primary)' }} />
                  </div>
                  <motion.button className="btn btn-primary btn-lg w-full" onClick={generateQuiz} disabled={generating || !topic}
                    whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} style={{ gap: 8 }}>
                    {generating ? <><div className="animate-spin" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} /> Generating Quiz...</> : <><Sparkles size={16} /> Generate AI Quiz</>}
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </div>
        )}

        {phase === 'result' && (
          <div style={{ maxWidth: 600, margin: '0 auto', paddingTop: 40 }}>
            <motion.div className="card" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: 48 }}>
              <div style={{ fontSize: '4rem', marginBottom: 16 }}>{percentage >= 80 ? '🏆' : percentage >= 60 ? '🎯' : '📚'}</div>
              <h2 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: 8 }} className="gradient-text">{percentage}%</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>Score: {score}/{totalPoints} points</p>
              <p style={{ marginBottom: 32 }}>{percentage >= 80 ? 'Excellent work! 🔥' : percentage >= 60 ? 'Good job! Keep practicing.' : 'Review the material and try again!'}</p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button className="btn btn-secondary" onClick={() => { setPhase('setup'); setScore(0); setQuiz(null); }}>New Quiz</button>
                <button className="btn btn-primary" onClick={() => loadQuiz(quiz!)}>Retry</button>
              </div>
            </motion.div>
          </div>
        )}

        {phase === 'quiz' && (
          <div style={{ maxWidth: 700, margin: '0 auto', paddingTop: 20 }}>
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span>Question {currentQ + 1} of {quiz?.questions.length}</span>
                <span>Score: {score} pts</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: `${((currentQ) / (quiz?.questions.length || 1)) * 100}%` }} /></div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={currentQ} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="card" style={{ padding: 32 }}>
                <div className="badge badge-primary" style={{ marginBottom: 16 }}>
                  {q?.difficulty} · {q?.points || 10} pts
                </div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 28, lineHeight: 1.5 }}>{q?.question}</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {q?.options.map((opt, i) => {
                    const isSelected = selected === opt;
                    const isCorrect = opt === q.correctAnswer;
                    const showFeedback = !!selected;
                    return (
                      <motion.button key={i} onClick={() => handleAnswer(opt)} whileHover={!selected ? { x: 4 } : {}}
                        style={{
                          padding: '14px 18px', borderRadius: 'var(--radius-md)', border: '1px solid', textAlign: 'left',
                          fontSize: '0.9rem', cursor: selected ? 'default' : 'pointer', fontWeight: 500, transition: 'all 0.3s',
                          borderColor: showFeedback ? (isCorrect ? 'var(--success)' : isSelected ? 'var(--danger)' : 'var(--border)') : 'var(--border)',
                          background: showFeedback ? (isCorrect ? 'hsla(152,69%,46%,0.15)' : isSelected ? 'hsla(4,85%,60%,0.15)' : 'var(--surface-2)') : 'var(--surface-2)',
                          color: showFeedback ? (isCorrect ? 'hsl(152,69%,60%)' : isSelected ? 'hsl(4,85%,75%)' : 'var(--text-secondary)') : 'var(--text-primary)',
                        }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          {opt}
                          {showFeedback && isCorrect && <CheckCircle size={16} style={{ color: 'var(--success)', flexShrink: 0 }} />}
                          {showFeedback && isSelected && !isCorrect && <XCircle size={16} style={{ color: 'var(--danger)', flexShrink: 0 }} />}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
                {selected && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    style={{ marginTop: 20, padding: '14px 18px', background: 'hsla(258,90%,66%,0.1)', borderRadius: 'var(--radius-md)', border: '1px solid hsla(258,90%,66%,0.2)' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-light)', marginBottom: 4 }}>💡 Explanation</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{q?.explanation}</div>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
