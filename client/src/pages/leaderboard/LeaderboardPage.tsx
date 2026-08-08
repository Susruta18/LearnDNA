import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../../store/authStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const rankColors: Record<number, string> = { 1: '#F59E0B', 2: '#9CA3AF', 3: '#CD7F32' };
const getBadge = (rank: number) => (rank === 1 ? '🏆' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '');

export default function LeaderboardPage() {
  const { user } = useAuthStore();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/users/leaderboard`);
        const mappedUsers = data.leaderboard.map((u: any, i: number) => ({
          rank: i + 1,
          name: u.name,
          avatar: u.avatar || (i % 2 === 0 ? '🧑‍💻' : '👩‍💻'),
          xp: u.xp || 0,
          streak: u.streak || 0,
          level: u.level || 1,
          badge: getBadge(i + 1),
          isYou: user && u._id === user._id
        }));
        
        // Ensure we always have at least 3 users for the podium layout
        while (mappedUsers.length < 3) {
          mappedUsers.push({
            rank: mappedUsers.length + 1,
            name: 'Waiting for users...',
            avatar: '👤',
            xp: 0, streak: 0, level: 1,
            badge: getBadge(mappedUsers.length + 1)
          });
        }
        
        setLeaderboard(mappedUsers);
      } catch (e) {
        console.error('Failed to fetch leaderboard:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [user]);

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading Leaderboard...</div>;
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🏆 Leaderboard</h1>
        <p className="page-subtitle">Compete with learners worldwide. Keep your streak alive!</p>
      </div>

      {/* Top 3 podium */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 16, marginBottom: 40 }}>
        {[leaderboard[1], leaderboard[0], leaderboard[2]].map((u, i) => {
          if (!u) return null;
          const heights = [160, 200, 140];
          const positions = [2, 1, 3];
          return (
            <motion.div key={u.rank} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.2 }}
              style={{ textAlign: 'center', width: 120 }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>{u.avatar}</div>
              <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8 }}>{u.xp.toLocaleString()} XP</div>
              <div style={{
                height: heights[i], background: `${rankColors[positions[i]] || 'var(--surface-3)'}30`,
                borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                border: `2px solid ${rankColors[positions[i]] || 'var(--border)'}50`,
                fontSize: '2rem',
              }}>
                {u.badge || positions[i]}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Full Table */}
      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {['Global', 'Weekly', 'Friends'].map((tab, i) => (
            <button key={tab} style={{ padding: '6px 16px', borderRadius: 'var(--radius-full)', border: '1px solid', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600, borderColor: i === 0 ? 'var(--primary)' : 'var(--border)', background: i === 0 ? 'hsla(258,90%,66%,0.15)' : 'transparent', color: i === 0 ? 'var(--primary-light)' : 'var(--text-secondary)' }}>{tab}</button>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {leaderboard.map((u, i) => (
            <motion.div key={u.rank} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 16px', borderRadius: 'var(--radius-md)', background: u.isYou ? 'hsla(258,90%,66%,0.1)' : 'transparent', border: u.isYou ? '1px solid hsla(258,90%,66%,0.3)' : '1px solid transparent', marginBottom: 4 }}>
              <div style={{ width: 32, textAlign: 'center', fontWeight: 800, fontSize: '1rem', color: rankColors[u.rank] || 'var(--text-muted)', fontFamily: 'var(--font-display)' }}>
                {rankColors[u.rank] ? u.badge : `#${u.rank}`}
              </div>
              <div style={{ fontSize: '1.8rem', width: 40, textAlign: 'center' }}>{u.avatar}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{u.name} {u.isYou && <span className="badge badge-primary" style={{ fontSize: '0.65rem', marginLeft: 6 }}>You</span>}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Level {u.level}</div>
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, color: 'var(--warning)' }}>{u.xp.toLocaleString()}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>XP</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: 2 }}><Flame size={12} />{u.streak}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>streak</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
