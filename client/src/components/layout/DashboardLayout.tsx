import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import {
  LayoutDashboard, Map, Bot, BookOpen, Layers, FileText, GitBranch,
  Video, Briefcase, Trophy, User, Settings, LogOut, Sun, Moon,
  ChevronLeft, ChevronRight, Bell, Search, Dna, Menu
} from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/roadmap', icon: Map, label: 'Roadmap' },
  { path: '/tutor', icon: Bot, label: 'AI Tutor' },
  { path: '/quiz', icon: BookOpen, label: 'Quizzes' },
  { path: '/flashcards', icon: Layers, label: 'Flashcards' },
  { path: '/notes', icon: FileText, label: 'Notes' },
  { path: '/mindmap', icon: GitBranch, label: 'Mind Maps' },
  { path: '/videos', icon: Video, label: 'Videos' },
  { path: '/career', icon: Briefcase, label: 'Career' },
  { path: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
];

export default function DashboardLayout() {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme, sidebarCollapsed, toggleSidebar } = useThemeStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchNotifications = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/notifications`);
        setNotifications(data.notifications || []);
      } catch (err) {
        console.error('Failed to fetch notifications', err);
      }
    };
    fetchNotifications();
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = async () => {
    try {
      await axios.put(`${API_URL}/api/notifications/read-all`);
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const xpForNextLevel = (user?.level || 1) ** 2 * 100;
  const xpProgress = Math.min(((user?.xp || 0) % xpForNextLevel) / xpForNextLevel * 100, 100);

  return (
    <div className="layout">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        className={`sidebar ${sidebarCollapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        initial={false}
        animate={{ width: sidebarCollapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Logo */}
        <div className="sidebar-logo">
          <div style={{
            width: 38, height: 38, background: 'var(--gradient-primary)',
            borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0
          }}>
            <Dna size={22} color="white" />
          </div>
          {!sidebarCollapsed && (
            <motion.span
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem' }}
              className="gradient-text"
            >
              LearnDNA
            </motion.span>
          )}
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path;
            return (
              <motion.div
                key={path}
                className={`sidebar-item ${isActive ? 'active' : ''}`}
                onClick={() => { navigate(path); setMobileOpen(false); }}
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.97 }}
                title={sidebarCollapsed ? label : ''}
              >
                <Icon className="sidebar-icon" size={20} />
                {!sidebarCollapsed && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {label}
                  </motion.span>
                )}
              </motion.div>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div style={{ padding: 'var(--space-4)', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {/* XP Bar (only when expanded) */}
          {!sidebarCollapsed && user && (
            <div style={{ padding: '8px 0', marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>Level {user.level}</span>
                <span>{user.xp} XP</span>
              </div>
              <div className="xp-bar">
                <motion.div
                  className="xp-bar-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
            </div>
          )}

          <div className={`sidebar-item ${location.pathname === '/profile' ? 'active' : ''}`}
            onClick={() => navigate('/profile')}
            style={{ cursor: 'pointer' }}>
            <User className="sidebar-icon" size={20} />
            {!sidebarCollapsed && <span>Profile</span>}
          </div>

          <div className="sidebar-item" onClick={handleLogout} style={{ cursor: 'pointer', color: 'var(--danger)' }}>
            <LogOut className="sidebar-icon" size={20} style={{ color: 'var(--danger)' }} />
            {!sidebarCollapsed && <span>Logout</span>}
          </div>
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={toggleSidebar}
          style={{
            position: 'absolute', right: -14, top: 80,
            width: 28, height: 28, borderRadius: '50%',
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', zIndex: 10, color: 'var(--text-secondary)',
            boxShadow: 'var(--shadow)'
          }}
        >
          {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </motion.aside>

      {/* Navbar */}
      <header className={`navbar ${sidebarCollapsed ? 'navbar-collapsed' : ''}`}
        style={{ left: sidebarCollapsed ? 72 : 260, transition: 'left 0.3s ease' }}>
        <div className="navbar-left">
          <button className="btn btn-ghost btn-icon" onClick={() => setMobileOpen(!mobileOpen)} id="mobile-menu-btn">
            <Menu size={20} />
          </button>
          <div className="input-wrapper" style={{ width: 280 }}>
            <Search className="input-icon" size={16} />
            <input className="input input-icon-left" placeholder="Search anything..." style={{ background: 'var(--surface-2)', height: 38 }} />
          </div>
        </div>

        <div className="navbar-right">
          {/* Streak */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--surface-2)', padding: '6px 12px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)' }}>
            <span>🔥</span>
            <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{user?.streak || 0}</span>
          </div>

          {/* Notifications */}
          <div style={{ position: 'relative' }}>
            <button 
              className="btn btn-ghost btn-icon" 
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: 4, right: 4, width: 8, height: 8,
                  background: 'var(--primary)', borderRadius: '50%'
                }} />
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  style={{
                    position: 'absolute', top: '100%', right: 0, marginTop: 8,
                    width: 320, background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)',
                    zIndex: 50, overflow: 'hidden'
                  }}
                >
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>Notifications</h3>
                    {unreadCount > 0 && (
                      <button onClick={markAllAsRead} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.8rem', cursor: 'pointer', padding: 0 }}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <div key={notif._id || notif.id} style={{ 
                          padding: '12px 16px', 
                          borderBottom: '1px solid var(--border)',
                          background: notif.read ? 'transparent' : 'rgba(var(--primary-rgb), 0.05)',
                          display: 'flex', gap: 12, cursor: 'pointer'
                        }}>
                          <div style={{ width: 8, paddingTop: 6, flexShrink: 0 }}>
                            {!notif.read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)' }} />}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 2 }}>{notif.title}</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>{notif.message}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {notif.createdAt ? new Date(notif.createdAt).toLocaleDateString() : 'Just now'}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme toggle */}
          <button className="btn btn-ghost btn-icon" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* User avatar */}
          <div
            onClick={() => navigate('/profile')}
            style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
              border: '2px solid var(--primary)'
            }}
          >
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              user?.name?.charAt(0).toUpperCase() || 'U'
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`main-content ${sidebarCollapsed ? 'main-content-collapsed' : ''}`}
        style={{
          marginLeft: sidebarCollapsed ? 72 : 260,
          transition: 'margin-left 0.3s ease',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -16, filter: 'blur(4px)' }}
            transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
