import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dna, Zap, Brain, Target, Trophy, Star, ArrowRight, Check, Play, Bot, Map, Layers, GitBranch, Briefcase, BarChart3, Users, Shield } from 'lucide-react';

const fadeUp = { initial: { opacity: 0, y: 40 }, animate: { opacity: 1, y: 0 } };
const stagger = { animate: { transition: { staggerChildren: 0.1 } } };

function AnimatedSection({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div ref={ref} initial="initial" animate={inView ? 'animate' : 'initial'} variants={stagger} className={className}>
      {children}
    </motion.div>
  );
}

const features = [
  { icon: Dna, color: '#8B5CF6', title: 'Learning DNA Engine', desc: 'AI generates your unique learning profile from quiz performance, study patterns, and engagement metrics.' },
  { icon: Map, color: '#06B6D4', title: 'Personalized Roadmaps', desc: 'Dynamic 8-week learning paths that adapt to your DNA score and career goals.' },
  { icon: Bot, color: '#10B981', title: 'AI Tutor Chat', desc: 'Ask anything, get expert explanations with code examples and analogies. Available 24/7.' },
  { icon: Brain, color: '#F59E0B', title: 'Video Intelligence', desc: 'Drop any YouTube URL. Get transcripts, summaries, key points, and generate quizzes instantly.' },
  { icon: Layers, color: '#EF4444', title: 'Smart Flashcards', desc: 'Spaced repetition algorithm (SM-2) ensures you review cards at the perfect time to maximize retention.' },
  { icon: GitBranch, color: '#8B5CF6', title: 'AI Mind Maps', desc: 'Transform any topic into an interactive, explorable mind map in seconds.' },
  { icon: Briefcase, color: '#06B6D4', title: 'Career Tools', desc: 'Resume analyzer, skill gap analysis, AI career coach, and mock interviews.' },
  { icon: Trophy, color: '#F59E0B', title: 'Gamification', desc: 'XP system, badges, leaderboards, and streaks that make learning addictive.' },
];

const stats = [
  { value: '10K+', label: 'Active Learners' },
  { value: '94%', label: 'Course Completion' },
  { value: '3.2×', label: 'Faster Learning' },
  { value: '89%', label: 'Job Placement Rate' },
];

const pricing = [
  { name: 'Free', price: '$0', period: '/month', features: ['3 AI chats per day', '1 personalized roadmap', 'Basic quiz generator', 'Learning DNA profile', '5 flashcard decks'], cta: 'Get Started Free', featured: false },
  { name: 'Premium', price: '$19', period: '/month', features: ['Unlimited AI tutor chats', 'All AI tools unlocked', 'Video intelligence', 'Resume analyzer', 'Mock interviews', 'PDF export', 'Priority support'], cta: 'Start Premium', featured: true },
  { name: 'Student', price: '$9', period: '/month', features: ['Everything in Premium', 'Study group matching', 'Teacher dashboard', 'Course certificates', 'Career coaching', 'API access'], cta: 'Student Plan', featured: false },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* Navbar */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 64, zIndex: 200,
        background: 'rgba(12,15,28,0.8)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 48px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: 'var(--gradient-primary)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Dna size={20} color="white" />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem' }} className="gradient-text">LearnDNA</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn btn-ghost" onClick={() => navigate('/login')}>Sign In</button>
          <button className="btn btn-primary" onClick={() => navigate('/register')}>Get Started Free</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-gradient" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 64, position: 'relative', overflow: 'hidden' }}>
        {/* Animated background orbs */}
        <div style={{ position: 'absolute', top: '15%', left: '8%', width: 400, height: 400, background: 'radial-gradient(circle, hsla(258,90%,66%,0.15) 0%, transparent 70%)', filter: 'blur(40px)', animation: 'float 6s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', top: '40%', right: '5%', width: 300, height: 300, background: 'radial-gradient(circle, hsla(192,91%,54%,0.12) 0%, transparent 70%)', filter: 'blur(40px)', animation: 'float 8s ease-in-out infinite reverse' }} />
        <div style={{ position: 'absolute', bottom: '10%', left: '30%', width: 250, height: 250, background: 'radial-gradient(circle, hsla(300,80%,60%,0.1) 0%, transparent 70%)', filter: 'blur(40px)', animation: 'float 7s ease-in-out infinite 2s' }} />

        <div style={{ textAlign: 'center', maxWidth: 900, padding: '0 24px', position: 'relative', zIndex: 1 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="badge badge-primary" style={{ marginBottom: 24, fontSize: '0.8rem' }}>
              <Zap size={12} /> AI-Powered Learning Platform
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: 24 }}
          >
            Your Learning Has a{' '}
            <span className="gradient-text">DNA</span>
            <br />
            We Decode It.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', color: 'var(--text-secondary)', maxWidth: 640, margin: '0 auto 40px', lineHeight: 1.7 }}
          >
            LearnDNA reads your unique learning fingerprint — speed, style, strengths, and gaps — and generates a hyper-personalized AI learning journey just for you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <button className="btn btn-primary btn-xl" onClick={() => navigate('/register')}
              style={{ gap: 8 }}>
              Start Learning Free <ArrowRight size={18} />
            </button>
            <button className="btn btn-xl glass-strong" style={{ gap: 8, color: 'var(--text-primary)' }}>
              <Play size={16} /> Watch Demo
            </button>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            style={{ display: 'flex', gap: 40, justifyContent: 'center', marginTop: 64, flexWrap: 'wrap' }}
          >
            {stats.map(({ value, label }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)' }} className="gradient-text">{value}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '120px 48px', maxWidth: 1280, margin: '0 auto' }}>
        <AnimatedSection>
          <motion.div variants={fadeUp} style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, marginBottom: 16 }}>
              Every Feature Powered by <span className="gradient-text">Artificial Intelligence</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: 600, margin: '0 auto' }}>
              Not just a platform — a complete AI learning OS that adapts to you every single session.
            </p>
          </motion.div>
          <div className="grid-4">
            {features.map(({ icon: Icon, color, title, desc }) => (
              <motion.div key={title} variants={fadeUp} className="card card-hover"
                style={{ cursor: 'pointer' }}>
                <div style={{ width: 48, height: 48, background: `${color}20`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, border: `1px solid ${color}30` }}>
                  <Icon size={24} style={{ color }} />
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 8 }}>{title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</p>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* DNA Score Section */}
      <section style={{ padding: '80px 48px', background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
          <AnimatedSection>
            <motion.div variants={fadeUp}>
              <div className="badge badge-secondary" style={{ marginBottom: 16 }}>Learning DNA Engine</div>
              <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', fontWeight: 800, marginBottom: 16, lineHeight: 1.2 }}>
                Your Personal <span className="gradient-text">Learning Profile</span> Updates in Real-Time
              </h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 24 }}>
                Every quiz you take, every video you watch, every note you write — it all feeds into your DNA score. The more you learn, the smarter your personalization becomes.
              </p>
              {['Tracks 8+ learning signals', 'Generates daily adaptive missions', 'Updates after every session', 'Powers your personalized roadmap'].map(item => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 20, height: 20, background: 'var(--gradient-success)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Check size={12} color="white" />
                  </div>
                  <span style={{ fontSize: '0.9rem' }}>{item}</span>
                </div>
              ))}
            </motion.div>
          </AnimatedSection>

          {/* DNA Score Card Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass"
            style={{ padding: 32, position: 'relative' }}
          >
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Your DNA Score</div>
              <div style={{ fontSize: '4rem', fontWeight: 900, fontFamily: 'var(--font-display)' }} className="gradient-text">78</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Above average learner 🧬</div>
            </div>
            {[
              { label: 'Quiz Accuracy', value: 84, color: '#8B5CF6' },
              { label: 'Consistency', value: 72, color: '#06B6D4' },
              { label: 'Learning Speed', value: 68, color: '#10B981' },
              { label: 'Engagement', value: 91, color: '#F59E0B' },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                  <span style={{ fontWeight: 600, color }}>{value}%</span>
                </div>
                <div className="progress-bar" style={{ height: 6 }}>
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${value}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.3 }}
                    style={{ height: '100%', background: color, borderRadius: 999 }}
                  />
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing */}
      <section style={{ padding: '120px 48px', maxWidth: 1100, margin: '0 auto' }}>
        <AnimatedSection>
          <motion.div variants={fadeUp} style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, marginBottom: 16 }}>
              Simple, <span className="gradient-text">Transparent</span> Pricing
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Start free, upgrade when you're ready.</p>
          </motion.div>
          <div className="grid-3">
            {pricing.map(({ name, price, period, features: fs, cta, featured }) => (
              <motion.div key={name} variants={fadeUp}
                style={{
                  background: featured ? 'var(--gradient-primary)' : 'var(--surface)',
                  border: featured ? 'none' : '1px solid var(--border)',
                  borderRadius: 'var(--radius-xl)', padding: 32, position: 'relative',
                  boxShadow: featured ? 'var(--glow-primary)' : 'none',
                  transform: featured ? 'scale(1.03)' : 'scale(1)',
                }}>
                {featured && <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: 'var(--gradient-gold)', borderRadius: 999, padding: '4px 16px', fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap' }}>⭐ Most Popular</div>}
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 8 }}>{name}</h3>
                <div style={{ marginBottom: 24 }}>
                  <span style={{ fontSize: '2.5rem', fontWeight: 900 }}>{price}</span>
                  <span style={{ color: featured ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)' }}>{period}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
                  {fs.map(f => (
                    <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem' }}>
                      <Check size={14} style={{ color: featured ? 'white' : 'var(--success)', flexShrink: 0 }} />
                      <span style={{ color: featured ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)' }}>{f}</span>
                    </div>
                  ))}
                </div>
                <button
                  className={`btn btn-${featured ? 'secondary' : 'primary'} w-full`}
                  onClick={() => navigate('/register')}
                  style={featured ? { background: 'white', color: 'var(--primary-dark)' } : {}}
                >
                  {cta}
                </button>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '40px 48px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
          <div style={{ width: 28, height: 28, background: 'var(--gradient-primary)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Dna size={16} color="white" />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }} className="gradient-text">LearnDNA</span>
        </div>
        <p>© 2026 LearnDNA. Built for the future of personalized education.</p>
      </footer>
    </div>
  );
}
