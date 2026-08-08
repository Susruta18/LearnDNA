import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { User, Mail, Zap, Trophy, Flame, Star, Calendar, Edit3 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const badges = [
  { icon: '🔥', name: 'Fire Starter', desc: '7-day streak', earned: true },
  { icon: '🧠', name: 'Knowledge Seeker', desc: 'Completed 10 quizzes', earned: true },
  { icon: '⚡', name: 'Speed Learner', desc: 'Finished a course in record time', earned: true },
  { icon: '🏆', name: 'Top 10', desc: 'Reached global top 10', earned: false },
  { icon: '💎', name: 'Diamond Mind', desc: 'Perfect DNA score', earned: false },
  { icon: '🌙', name: 'Night Owl', desc: 'Studied past midnight', earned: true },
  { icon: '📚', name: 'Bookworm', desc: 'Read 50 articles', earned: false },
  { icon: '🎯', name: 'Sharpshooter', desc: '100% quiz accuracy', earned: true },
];

export default function ProfilePage() {
  const { user, token, updateUser, logout } = useAuthStore();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [language, setLanguage] = useState(user?.preferences?.language || 'English');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const res = await axios.put(`${API_URL}/api/users/me`, { 
        name, 
        preferences: { ...(user?.preferences || {}), language } 
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      updateUser(res.data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) return;
    try {
      await axios.delete(`${API_URL}/api/users/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      logout();
      navigate('/login');
      toast.success('Account deleted successfully');
    } catch (err) {
      toast.error('Failed to delete account');
    }
  };
  const xpForNext = (user?.level || 1) ** 2 * 100;
  const xpCurrent = (user?.xp || 0) % xpForNext;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">👤 My Profile</h1>
        <p className="page-subtitle">Your learning journey, achievements, and DNA score</p>
      </div>

      <div className="grid-2" style={{ marginBottom: 24, alignItems: 'start' }}>
        {/* Profile Card */}
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', padding: 36, position: 'relative' }}>
          <button className="btn btn-ghost btn-icon btn-sm" style={{ position: 'absolute', top: 16, right: 16 }}>
            <Edit3 size={16} />
          </button>
          {/* Avatar */}
          <div style={{ width: 96, height: 96, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '2.5rem', fontWeight: 800, border: '4px solid var(--primary)', boxShadow: 'var(--glow-primary)' }}>
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 4 }}>{user?.name || 'User'}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 16 }}>{user?.email}</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 20 }}>
            <span className="badge badge-primary">Level {user?.level || 1}</span>
            <span className={`badge badge-${user?.plan === 'premium' ? 'warning' : 'secondary'}`}>{user?.plan || 'Free'}</span>
          </div>
          {/* XP Progress */}
          <div style={{ textAlign: 'left', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 6 }}>
              <span>Level {user?.level || 1} Progress</span>
              <span>{xpCurrent}/{xpForNext} XP</span>
            </div>
            <div className="xp-bar" style={{ height: 8 }}>
              <motion.div className="xp-bar-fill" initial={{ width: 0 }} animate={{ width: `${(xpCurrent / xpForNext) * 100}%` }} transition={{ duration: 1.5 }} />
            </div>
          </div>
          <div className="grid-2" style={{ gap: 8 }}>
            {[
              { icon: Zap, label: 'Total XP', value: (user?.xp || 0).toLocaleString(), color: '#F59E0B' },
              { icon: Flame, label: 'Streak', value: `${user?.streak || 0} days`, color: '#EF4444' },
              { icon: Star, label: 'Best Streak', value: `${user?.longestStreak || 0} days`, color: '#8B5CF6' },
              { icon: Trophy, label: 'Badges', value: `${user?.badges?.length || 4}`, color: '#06B6D4' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', padding: '12px', textAlign: 'center', border: '1px solid var(--border)' }}>
                <Icon size={16} style={{ color, margin: '0 auto 4px' }} />
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{value}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Badges Grid */}
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>🏅 Achievements ({badges.filter(b => b.earned).length}/{badges.length})</h3>
          <div className="grid-2" style={{ gap: 10 }}>
            {badges.map(badge => (
              <motion.div key={badge.name} whileHover={{ scale: 1.02 }}
                style={{ padding: '12px', background: badge.earned ? 'hsla(258,90%,66%,0.1)' : 'var(--surface-2)', borderRadius: 'var(--radius-md)', border: `1px solid ${badge.earned ? 'hsla(258,90%,66%,0.3)' : 'var(--border)'}`, opacity: badge.earned ? 1 : 0.5, cursor: 'default' }}>
                <div style={{ fontSize: '1.8rem', marginBottom: 6 }}>{badge.icon}</div>
                <div style={{ fontWeight: 700, fontSize: '0.8rem', marginBottom: 2 }}>{badge.name}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{badge.desc}</div>
                {badge.earned && <div style={{ fontSize: '0.65rem', color: 'var(--success)', marginTop: 4, fontWeight: 600 }}>✓ Earned</div>}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Preferences */}
      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>⚙️ Preferences</h3>
        <div className="grid-3" style={{ gap: 16 }}>
          <div className="input-group">
            <label className="input-label">Display Name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="input-group">
            <label className="input-label">Email</label>
            <input className="input" defaultValue={user?.email} disabled />
          </div>
          <div className="input-group">
            <label className="input-label">Language</label>
            <select className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Spanish">Spanish</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
          <button className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }} onClick={handleDelete}>
            Delete Account
          </button>
        </div>
      </motion.div>
    </div>
  );
}
