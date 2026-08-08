import { useState } from 'react';
import { motion } from 'framer-motion';
import { Video, Link2, Sparkles, Clock, Tag, BookOpen } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const demoVideos = [
  { id: '1', title: 'React Hooks Complete Guide', topic: 'React', duration: '1h 20m', keyPoints: ['useState and useEffect basics', 'Custom hooks patterns', 'Performance optimization with useMemo', 'Context API with hooks'], summary: 'A comprehensive guide to React hooks covering all built-in hooks and patterns for building scalable React applications.' },
  { id: '2', title: 'Python Machine Learning Crash Course', topic: 'AI/ML', duration: '2h 45m', keyPoints: ['Supervised vs unsupervised learning', 'scikit-learn fundamentals', 'Model evaluation metrics', 'Feature engineering techniques'], summary: 'An intensive introduction to machine learning concepts using Python and scikit-learn library.' },
];

export default function VideosPage() {
  const { token } = useAuthStore();
  const [url, setUrl] = useState('');
  const [processing, setProcessing] = useState(false);
  const [selected, setSelected] = useState<any>(demoVideos[0]);

  const process = async () => {
    toast('Video intelligence coming soon! Add OPENAI_API_KEY to enable full transcription.');
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🎥 Video Intelligence</h1>
        <p className="page-subtitle">Drop any YouTube URL — get transcript, summary, key points, and quiz</p>
      </div>

      {/* URL Input */}
      <div className="card" style={{ marginBottom: 24, padding: '20px 24px' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <div className="input-wrapper" style={{ flex: 1 }}>
            <Link2 className="input-icon" size={16} />
            <input className="input input-icon-left" placeholder="Paste YouTube URL... (e.g. https://youtube.com/watch?v=...)" value={url} onChange={e => setUrl(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={process} disabled={processing || !url} style={{ gap: 6, flexShrink: 0 }}>
            <Sparkles size={14} /> Analyze Video
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Video List */}
        <div>
          <h3 style={{ fontWeight: 700, marginBottom: 12 }}>📚 Processed Videos</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {demoVideos.map(v => (
              <motion.div key={v.id} onClick={() => setSelected(v)} whileHover={{ x: 4 }}
                style={{ padding: '14px 16px', background: selected?.id === v.id ? 'hsla(258,90%,66%,0.1)' : 'var(--surface)', border: '1px solid', borderColor: selected?.id === v.id ? 'var(--primary)' : 'var(--border)', borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <Video size={18} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 4 }}>{v.title}</div>
                    <div style={{ display: 'flex', gap: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span><Tag size={10} style={{ display: 'inline', marginRight: 3 }} />{v.topic}</span>
                      <span><Clock size={10} style={{ display: 'inline', marginRight: 3 }} />{v.duration}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Video Detail */}
        {selected && (
          <motion.div key={selected.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="card" style={{ marginBottom: 12 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 8 }}>{selected.title}</h3>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <span className="badge badge-primary">{selected.topic}</span>
                <span className="badge badge-secondary">{selected.duration}</span>
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>📋 AI Summary</div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 16 }}>{selected.summary}</p>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>🔑 Key Points</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selected.keyPoints.map((kp: string) => (
                  <div key={kp} style={{ display: 'flex', gap: 8, fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--primary)' }}>•</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{kp}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                <button className="btn btn-primary btn-sm" style={{ gap: 4 }}><BookOpen size={13} /> Generate Quiz</button>
                <button className="btn btn-secondary btn-sm">Make Flashcards</button>
                <button className="btn btn-secondary btn-sm">Create Notes</button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
