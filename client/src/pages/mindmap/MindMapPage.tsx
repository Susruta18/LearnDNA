import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Plus, Trash2 } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface MindNode { id: string; label: string; parentId: string | null; level: number; color: string; }

const levelColors = ['#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];

export default function MindMapPage() {
  const { token } = useAuthStore();
  const [topic, setTopic] = useState('');
  const [nodes, setNodes] = useState<MindNode[]>([]);
  const [mapTitle, setMapTitle] = useState('');
  const [generating, setGenerating] = useState(false);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const [savedMaps, setSavedMaps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMapId, setActiveMapId] = useState<string | null>(null);

  const fetchMaps = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/mindmaps/me`, { headers: { Authorization: `Bearer ${token}` } });
      setSavedMaps(data.mindmaps || []);
    } catch (err) {
      toast.error('Failed to load mind maps');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchMaps();
  }, [fetchMaps]);

  const loadMap = async (id: string) => {
    try {
      const { data } = await axios.get(`${API_URL}/api/mindmaps/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (data.mindmap) {
        setNodes(data.mindmap.nodes || []);
        setMapTitle(data.mindmap.title);
        setActiveMapId(data.mindmap._id);
        setSelectedNode(null);
      }
    } catch (err) {
      toast.error('Failed to load this mind map');
    }
  };

  const generate = async () => {
    if (!topic.trim()) { toast.error('Enter a topic'); return; }
    setGenerating(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/ai/mindmap/generate`, { topic, depth: 3 }, { headers: { Authorization: `Bearer ${token}` } });
      if (data.mindmap?.nodes?.length) {
        
        // Save the generated map
        const saveRes = await axios.post(`${API_URL}/api/mindmaps`, {
          title: data.mindmap.title || topic,
          topic: topic,
          nodes: data.mindmap.nodes
        }, { headers: { Authorization: `Bearer ${token}` } });

        setNodes(data.mindmap.nodes);
        setMapTitle(data.mindmap.title || topic);
        setActiveMapId(saveRes.data.mindmap._id);
        setSavedMaps(prev => [saveRes.data.mindmap, ...prev]);
        toast.success('Mind map generated and saved! 🧠');
      }
    } catch { toast.error('Generation failed. Check API config.'); }
    setGenerating(false);
  };

  // Group by level for visual layout
  const byLevel: Record<number, MindNode[]> = {};
  nodes.forEach(n => { if (!byLevel[n.level]) byLevel[n.level] = []; byLevel[n.level].push(n); });
  const maxLevel = Math.max(...nodes.map(n => n.level), 0);

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 128px)', gap: 16 }}>
      {/* Sidebar for saved maps */}
      <div style={{ width: 260, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button className="btn btn-primary w-full" onClick={() => { setNodes([]); setTopic(''); setActiveMapId(null); }} style={{ gap: 6, flexShrink: 0 }}>
          <Plus size={14} /> New Mind Map
        </button>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {loading ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
          ) : savedMaps.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>No saved mind maps.</div>
          ) : savedMaps.map(m => (
            <motion.div key={m._id} onClick={() => loadMap(m._id)} whileHover={{ x: 3 }}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', cursor: 'pointer', border: '1px solid', transition: 'all 0.2s',
                borderColor: activeMapId === m._id ? 'var(--primary)' : 'var(--border)',
                background: activeMapId === m._id ? 'hsla(258,90%,66%,0.1)' : 'var(--surface)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{m.title}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.nodeCount} concepts</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflowY: 'auto', paddingRight: 16, display: 'flex', flexDirection: 'column' }}>
        {!nodes.length ? (
          <div>
            <div className="page-header" style={{ marginBottom: 24 }}>
              <h1 className="page-title">🧠 AI Mind Maps</h1>
              <p className="page-subtitle">Transform any topic into an interactive visual mind map</p>
            </div>
            <div style={{ maxWidth: 500, margin: '0 auto' }}>
              <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ padding: 32 }}>
                <div className="input-group" style={{ marginBottom: 20 }}>
                  <label className="input-label">Topic for Mind Map</label>
                  <input className="input" placeholder="e.g. Machine Learning, React Architecture, Cloud Computing..." value={topic} onChange={e => setTopic(e.target.value)} onKeyDown={e => e.key === 'Enter' && generate()} />
                </div>
                <button className="btn btn-primary btn-lg w-full" onClick={generate} disabled={generating || !topic} style={{ gap: 8 }}>
                  {generating ? <><div className="animate-spin" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} /> Generating...</> : <><Sparkles size={16} /> Generate Mind Map</>}
                </button>
              </motion.div>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <h1 className="page-title" style={{ fontSize: '1.6rem' }}>🧠 {mapTitle}</h1>
                <p className="page-subtitle">{nodes.length} concepts mapped</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => { setNodes([]); setTopic(''); setActiveMapId(null); }}>New Map</button>
            </div>

            {/* Horizontal tree view */}
            <div className="card" style={{ overflowX: 'auto', padding: 32 }}>
              <div style={{ display: 'flex', gap: 48, alignItems: 'flex-start', minWidth: 'max-content' }}>
                {Array.from({ length: maxLevel + 1 }, (_, level) => (
                  <div key={level} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
                      {level === 0 ? 'Core' : `Level ${level}`}
                    </div>
                    {(byLevel[level] || []).map(node => (
                      <motion.div
                        key={node.id}
                        onClick={() => setSelectedNode(node.id === selectedNode ? null : node.id)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        style={{
                          padding: level === 0 ? '16px 24px' : '10px 16px',
                          borderRadius: level === 0 ? 'var(--radius-lg)' : 'var(--radius-full)',
                          background: `${levelColors[level % levelColors.length]}20`,
                          border: `2px solid ${selectedNode === node.id ? levelColors[level % levelColors.length] : levelColors[level % levelColors.length] + '50'}`,
                          color: levelColors[level % levelColors.length],
                          fontWeight: level === 0 ? 800 : 600,
                          fontSize: level === 0 ? '1rem' : '0.825rem',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          maxWidth: 200,
                          boxShadow: selectedNode === node.id ? `0 0 20px ${levelColors[level % levelColors.length]}40` : 'none',
                        }}
                      >
                        {node.label}
                      </motion.div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
              {Object.entries(byLevel).map(([level, ns]) => (
                <span key={level} className="badge badge-primary">Level {level}: {ns.length} concepts</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
