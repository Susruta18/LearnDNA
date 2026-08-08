import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Map, Check, Plus, Trash2 } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const careerGoals = ['Full-Stack Developer', 'ML Engineer', 'Data Scientist', 'DevOps Engineer', 'Mobile Developer'];

export default function RoadmapPage() {
  const { token } = useAuthStore();
  const [goal, setGoal] = useState('');
  const [level, setLevel] = useState('beginner');
  const [roadmap, setRoadmap] = useState<any>(null);
  const [generating, setGenerating] = useState(false);
  
  const [savedRoadmaps, setSavedRoadmaps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRoadmaps = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/roadmaps/me`, { headers: { Authorization: `Bearer ${token}` } });
      setSavedRoadmaps(data.roadmaps || []);
      if (data.roadmaps && data.roadmaps.length > 0 && !roadmap) {
        setRoadmap(data.roadmaps[0]);
      }
    } catch (err) {
      toast.error('Failed to load roadmaps');
    } finally {
      setLoading(false);
    }
  }, [token, roadmap]);

  useEffect(() => {
    fetchRoadmaps();
  }, [fetchRoadmaps]);

  const generate = async () => {
    if (!goal.trim()) { toast.error('Select a career goal'); return; }
    setGenerating(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/ai/roadmap/generate`, { careerGoal: goal, currentLevel: level, interests: [], weeks: 8 }, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 15000,
      });
      if (data.roadmap) { 
        // Save the generated roadmap
        const saveRes = await axios.post(`${API_URL}/api/roadmaps`, {
          title: data.roadmap.title,
          careerGoal: goal,
          weeks: data.roadmap.weeks,
          difficulty: level
        }, { headers: { Authorization: `Bearer ${token}` } });
        
        setRoadmap(saveRes.data.roadmap);
        setSavedRoadmaps(prev => [saveRes.data.roadmap, ...prev]);
        toast.success('Roadmap generated and saved! 🗺️'); 
      }
      else toast.error('Failed to generate roadmap. Try again.');
    } catch (err: any) {
      toast.error('Generation failed. Check API configuration.');
    }
    setGenerating(false);
  };

  const toggleTask = async (weekIdx: number, taskIdx: number) => {
    if (!roadmap || !roadmap._id) return;
    const task = roadmap.weeks[weekIdx].tasks[taskIdx];
    const isCompleted = task.completed;
    
    // Optimistic UI update
    const updatedRoadmap = { ...roadmap };
    updatedRoadmap.weeks[weekIdx].tasks[taskIdx].completed = !isCompleted;
    setRoadmap(updatedRoadmap);

    try {
      const { data } = await axios.put(`${API_URL}/api/roadmaps/${roadmap._id}/task`, {
        weekIndex: weekIdx,
        taskIndex: taskIdx,
        completed: !isCompleted
      }, { headers: { Authorization: `Bearer ${token}` } });
      setRoadmap(data.roadmap);
      
      // Update in saved roadmaps list
      setSavedRoadmaps(prev => prev.map(r => r._id === data.roadmap._id ? data.roadmap : r));
    } catch (err) {
      toast.error('Failed to update task');
      // Revert optimistic update
      const revertedRoadmap = { ...roadmap };
      revertedRoadmap.weeks[weekIdx].tasks[taskIdx].completed = isCompleted;
      setRoadmap(revertedRoadmap);
    }
  };

  const totalTasks = roadmap?.weeks?.reduce((a: number, w: any) => a + w.tasks.length, 0) || 0;
  const doneTasks = roadmap?.weeks?.reduce((a: number, w: any) => a + w.tasks.filter((t:any) => t.completed).length, 0) || 0;
  const progress = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const typeColors: Record<string, string> = { video: '#8B5CF6', article: '#06B6D4', quiz: '#F59E0B', project: '#10B981', practice: '#EF4444' };
  const typeIcons: Record<string, string> = { video: '🎥', article: '📖', quiz: '📝', project: '🚀', practice: '💻' };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 128px)', gap: 16 }}>
      {/* Sidebar for saved roadmaps */}
      <div style={{ width: 260, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button className="btn btn-primary w-full" onClick={() => { setRoadmap(null); setGoal(''); }} style={{ gap: 6, flexShrink: 0 }}>
          <Plus size={14} /> New Roadmap
        </button>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {loading ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
          ) : savedRoadmaps.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>No saved roadmaps.</div>
          ) : savedRoadmaps.map(rm => (
            <motion.div key={rm._id} onClick={() => setRoadmap(rm)} whileHover={{ x: 3 }}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', cursor: 'pointer', border: '1px solid', transition: 'all 0.2s',
                borderColor: roadmap?._id === rm._id ? 'var(--primary)' : 'var(--border)',
                background: roadmap?._id === rm._id ? 'hsla(258,90%,66%,0.1)' : 'var(--surface)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{rm.title}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rm.completionPercent || 0}% Complete</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflowY: 'auto', paddingRight: 16 }}>
        <div className="page-header" style={{ marginBottom: 24 }}>
          <h1 className="page-title">🗺️ Learning Roadmap</h1>
          <p className="page-subtitle">AI-generated personalized learning paths tailored to your goals</p>
        </div>

        {!roadmap ? (
          <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ padding: 32 }}>
              <h2 style={{ fontWeight: 800, marginBottom: 20 }}>Generate Your Roadmap</h2>
              <div style={{ marginBottom: 20 }}>
                <label className="input-label" style={{ display: 'block', marginBottom: 10 }}>Career Goal</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {careerGoals.map(g => (
                    <button key={g} onClick={() => setGoal(g)} style={{ padding: '8px 16px', borderRadius: 'var(--radius-full)', border: '1px solid', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500, transition: 'all 0.2s', borderColor: goal === g ? 'var(--primary)' : 'var(--border)', background: goal === g ? 'hsla(258,90%,66%,0.15)' : 'var(--surface-2)', color: goal === g ? 'var(--primary-light)' : 'var(--text-secondary)' }}>
                      {goal === g && '✓ '}{g}
                    </button>
                  ))}
                </div>
                <div className="input-wrapper" style={{ marginTop: 10 }}>
                  <input className="input" placeholder="Or type a custom goal..." value={goal} onChange={e => setGoal(e.target.value)} />
                </div>
              </div>
              <div style={{ marginBottom: 24 }}>
                <label className="input-label" style={{ display: 'block', marginBottom: 10 }}>Your Current Level</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['beginner', 'intermediate', 'advanced'].map(l => (
                    <button key={l} onClick={() => setLevel(l)} style={{ flex: 1, padding: '10px', border: '1px solid', borderRadius: 'var(--radius-md)', cursor: 'pointer', textTransform: 'capitalize', fontWeight: 600, fontSize: '0.875rem', transition: 'all 0.2s', borderColor: level === l ? 'var(--primary)' : 'var(--border)', background: level === l ? 'hsla(258,90%,66%,0.15)' : 'var(--surface-2)', color: level === l ? 'var(--primary-light)' : 'var(--text-secondary)' }}>{l}</button>
                  ))}
                </div>
              </div>
              <button className="btn btn-primary btn-lg w-full" onClick={generate} disabled={generating || !goal} style={{ gap: 8 }}>
                {generating ? <><div className="animate-spin" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} /> Generating 8-Week Roadmap...</> : <><Sparkles size={16} /> Generate 8-Week Roadmap</>}
              </button>
            </motion.div>
          </div>
        ) : (
          <div>
            {/* Header stats */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="badge badge-primary">{roadmap.title}</div>
              <div className="badge badge-success">{progress}% complete</div>
              <div className="badge badge-secondary">{doneTasks}/{totalTasks} tasks done</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setRoadmap(null)} style={{ marginLeft: 'auto' }}>Generate New</button>
            </div>
            <div className="progress-bar" style={{ marginBottom: 32 }}>
              <motion.div className="progress-fill" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {roadmap.weeks?.map((week: any, wi: number) => (
                <motion.div key={wi} className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: wi * 0.05 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div>
                      <span className="badge badge-primary" style={{ marginRight: 10 }}>Week {week.week || (wi + 1)}</span>
                      <span style={{ fontWeight: 700, fontSize: '1rem' }}>{week.theme}</span>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {week.tasks.filter((t: any) => t.completed).length}/{week.tasks.length} done
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {week.tasks.map((task: any, ti: number) => {
                      const done = task.completed;
                      const color = typeColors[task.type] || '#8B5CF6';
                      return (
                        <motion.div key={ti} onClick={() => toggleTask(wi, ti)} whileHover={{ x: 4 }}
                          style={{ display: 'flex', gap: 12, padding: '10px 14px', background: done ? 'hsla(152,69%,46%,0.08)' : 'var(--surface-2)', borderRadius: 'var(--radius-md)', cursor: 'pointer', border: '1px solid', borderColor: done ? 'hsla(152,69%,46%,0.2)' : 'var(--border)', transition: 'all 0.2s', opacity: done ? 0.7 : 1 }}>
                          <div style={{ width: 22, height: 22, borderRadius: '50%', border: `2px solid ${done ? 'var(--success)' : color}`, background: done ? 'var(--success)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            {done && <Check size={11} color="white" />}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '0.875rem', fontWeight: 500, textDecoration: done ? 'line-through' : 'none' }}>{task.title}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: 8, marginTop: 2 }}>
                              <span>{typeIcons[task.type] || '📌'} {task.type}</span>
                              <span>·</span>
                              <span>⏱ {task.estimatedTime || 30} min</span>
                              <span>·</span>
                              <span style={{ color }}>{task.xpReward || 50} XP</span>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
