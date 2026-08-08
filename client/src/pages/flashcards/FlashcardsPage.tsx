import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronLeft, ChevronRight, RotateCcw, Check, X, Plus } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
interface Card { front: string; back: string; mastered?: boolean; reviewCount?: number; }

export default function FlashcardsPage() {
  const { token } = useAuthStore();
  const [topic, setTopic] = useState('');
  const [cards, setCards] = useState<Card[]>([]);
  const [deckName, setDeckName] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [phase, setPhase] = useState<'setup' | 'study'>('setup');
  const [stats, setStats] = useState({ known: 0, unknown: 0 });
  
  const [savedDecks, setSavedDecks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);

  const fetchDecks = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/flashcards/me`, { headers: { Authorization: `Bearer ${token}` } });
      setSavedDecks(data.decks || []);
    } catch (err) {
      toast.error('Failed to load flashcard decks');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchDecks();
  }, [fetchDecks]);

  const loadDeck = async (id: string) => {
    try {
      const { data } = await axios.get(`${API_URL}/api/flashcards/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (data.deck) {
        setCards(data.deck.cards || []);
        setDeckName(data.deck.deckName);
        setActiveDeckId(data.deck._id);
        setCurrentIdx(0);
        setFlipped(false);
        setPhase('study');
        setStats({ known: data.deck.masteredCount || 0, unknown: 0 });
      }
    } catch (err) {
      toast.error('Failed to load this deck');
    }
  };

  const generate = async () => {
    if (!topic.trim()) { toast.error('Enter a topic'); return; }
    setGenerating(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/ai/flashcards/generate`, { topic, count: 12 }, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 15000,
      });
      if (data.deck?.cards?.length) {
        
        // Save the generated deck
        const saveRes = await axios.post(`${API_URL}/api/flashcards`, {
          deckName: data.deck.deckName || topic,
          topic: topic,
          cards: data.deck.cards
        }, { headers: { Authorization: `Bearer ${token}` } });

        setCards(saveRes.data.deck.cards);
        setDeckName(saveRes.data.deck.deckName);
        setActiveDeckId(saveRes.data.deck._id);
        setSavedDecks(prev => [saveRes.data.deck, ...prev]);
        
        setCurrentIdx(0);
        setFlipped(false);
        setPhase('study');
        setStats({ known: 0, unknown: 0 });
        toast.success('Deck generated and saved! 📚');
      }
    } catch (err: any) {
      toast.error('Generation failed. Try again.');
    }
    setGenerating(false);
  };

  const handleKnow = async (known: boolean) => {
    // Optimistic update
    setCards(cs => cs.map((c, i) => i === currentIdx ? { ...c, mastered: known } : c));
    setStats(s => known ? { ...s, known: s.known + 1 } : { ...s, unknown: s.unknown + 1 });
    setFlipped(false);

    // Sync review to backend (SM-2)
    if (activeDeckId) {
      try {
        await axios.put(`${API_URL}/api/flashcards/${activeDeckId}/review`, {
          cardIndex: currentIdx,
          quality: known ? 4 : 1
        }, { headers: { Authorization: `Bearer ${token}` } });
      } catch (err) {
        console.error('Failed to sync review stats', err);
      }
    }

    setTimeout(() => {
      if (currentIdx < cards.length - 1) setCurrentIdx(i => i + 1);
      else toast.success(`Deck complete! 🎉 ${stats.known + (known ? 1 : 0)}/${cards.length} mastered`);
    }, 200);
  };

  const card = cards[currentIdx];

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 128px)', gap: 16 }}>
      {/* Sidebar */}
      <div style={{ width: 260, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button className="btn btn-primary w-full" onClick={() => { setPhase('setup'); setActiveDeckId(null); setTopic(''); }} style={{ gap: 6, flexShrink: 0 }}>
          <Plus size={14} /> New Deck
        </button>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {loading ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
          ) : savedDecks.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>No saved decks.</div>
          ) : savedDecks.map(deck => (
            <motion.div key={deck._id} onClick={() => loadDeck(deck._id)} whileHover={{ x: 3 }}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', cursor: 'pointer', border: '1px solid', transition: 'all 0.2s',
                borderColor: activeDeckId === deck._id ? 'var(--primary)' : 'var(--border)',
                background: activeDeckId === deck._id ? 'hsla(258,90%,66%,0.1)' : 'var(--surface)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{deck.deckName}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{deck.totalCards} cards · {deck.masteredCount} mastered</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflowY: 'auto', paddingRight: 16 }}>
        {phase === 'setup' ? (
          <div>
            <div className="page-header">
              <h1 className="page-title">📚 AI Flashcards</h1>
              <p className="page-subtitle">Generate smart flashcard decks with spaced repetition (SM-2)</p>
            </div>
            <div style={{ maxWidth: 500, margin: '0 auto' }}>
              <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ padding: 32 }}>
                <div className="input-group" style={{ marginBottom: 20 }}>
                  <label className="input-label">Topic for flashcards</label>
                  <input className="input" placeholder="e.g. JavaScript Promises, CSS Grid, Python decorators..."
                    value={topic} onChange={e => setTopic(e.target.value)} onKeyDown={e => e.key === 'Enter' && generate()} />
                </div>
                <button className="btn btn-primary btn-lg w-full" onClick={generate} disabled={generating || !topic} style={{ gap: 8 }}>
                  {generating ? <><div className="animate-spin" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} /> Generating...</> : <><Sparkles size={16} /> Generate 12 Flashcards</>}
                </button>
              </motion.div>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <h1 className="page-title" style={{ fontSize: '1.6rem' }}>📚 {deckName}</h1>
                <p className="page-subtitle">Card {currentIdx + 1} of {cards.length} · Click to flip</p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className="badge badge-success">✓ {stats.known} known</span>
                <span className="badge badge-danger">✗ {stats.unknown} review</span>
                <button className="btn btn-ghost btn-sm" onClick={() => { setPhase('setup'); setActiveDeckId(null); setTopic(''); }}>New Deck</button>
              </div>
            </div>

            {/* Progress */}
            <div className="progress-bar" style={{ marginBottom: 32, height: 6 }}>
              <div className="progress-fill" style={{ width: `${((currentIdx) / cards.length) * 100}%` }} />
            </div>

            {/* Flashcard with 3D flip */}
            <div style={{ perspective: 1000, maxWidth: 600, margin: '0 auto 32px', cursor: 'pointer' }} onClick={() => setFlipped(f => !f)}>
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                style={{ position: 'relative', width: '100%', height: 280, transformStyle: 'preserve-3d' }}
              >
                {/* Front */}
                <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Question</div>
                  <p style={{ fontSize: '1.3rem', fontWeight: 700, textAlign: 'center', lineHeight: 1.5 }}>{card?.front}</p>
                  <div style={{ marginTop: 20, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Click to reveal answer</div>
                </div>
                {/* Back */}
                <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: 'hsla(258,90%,66%,0.1)', border: '1px solid hsla(258,90%,66%,0.3)', borderRadius: 'var(--radius-xl)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--primary-light)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Answer</div>
                  <p style={{ fontSize: '1.1rem', textAlign: 'center', lineHeight: 1.6, color: 'var(--text-primary)' }}>{card?.back}</p>
                </div>
              </motion.div>
            </div>

            {/* Actions */}
            <AnimatePresence>
              {flipped && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                  style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
                  <motion.button className="btn btn-danger btn-lg" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={(e) => { e.stopPropagation(); handleKnow(false); }} style={{ gap: 8 }}>
                    <X size={18} /> Still Learning
                  </motion.button>
                  <motion.button className="btn btn-success btn-lg" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={(e) => { e.stopPropagation(); handleKnow(true); }} style={{ gap: 8 }}>
                    <Check size={18} /> Got It!
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 20 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => { setCurrentIdx(i => Math.max(0, i - 1)); setFlipped(false); }} disabled={currentIdx === 0} style={{ gap: 6 }}>
                <ChevronLeft size={14} /> Prev
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => { setCurrentIdx(0); setFlipped(false); setStats({ known: 0, unknown: 0 }); }} style={{ gap: 6 }}>
                <RotateCcw size={14} /> Restart
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => { setCurrentIdx(i => Math.min(cards.length - 1, i + 1)); setFlipped(false); }} disabled={currentIdx === cards.length - 1} style={{ gap: 6 }}>
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
