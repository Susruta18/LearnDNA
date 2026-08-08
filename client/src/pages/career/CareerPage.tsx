import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { Briefcase, FileText, Target, MessageSquare, TrendingUp } from 'lucide-react';

const demoAnalysis = {
  score: 72,
  strengths: ['Strong JavaScript fundamentals', 'React experience', 'Team collaboration'],
  gaps: ['No Docker/Kubernetes experience', 'Missing system design skills', 'No TypeScript projects shown'],
  suggestions: ['Add 2-3 TypeScript projects', 'Complete a Docker certification', 'Write a system design blog post'],
  jobMatches: [
    { title: 'Frontend Developer', match: 88, missing: ['TypeScript'] },
    { title: 'Full-Stack Engineer', match: 74, missing: ['Node.js', 'Docker'] },
    { title: 'React Developer', match: 92, missing: ['Testing (Jest)'] },
  ]
};

export default function CareerPage() {
  const { user } = useAuthStore();

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">💼 Career Dashboard</h1>
        <p className="page-subtitle">AI-powered career tools, resume analysis, and skill gap detection</p>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Resume Score Card */}
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
            <div>
              <h3 style={{ fontWeight: 700, marginBottom: 4 }}>Resume Analysis</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI-powered resume scoring</p>
            </div>
            <FileText size={22} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: '3.5rem', fontWeight: 900 }} className="gradient-text">{demoAnalysis.score}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Resume Score / 100</div>
          </div>
          <div className="progress-bar" style={{ marginBottom: 20 }}>
            <motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${demoAnalysis.score}%` }} transition={{ duration: 1.2 }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--success)', marginBottom: 4 }}>✅ Strengths</div>
            {demoAnalysis.strengths.map(s => <div key={s} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>• {s}</div>)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--danger)', marginBottom: 4 }}>⚠️ Gaps to Address</div>
            {demoAnalysis.gaps.map(g => <div key={g} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>• {g}</div>)}
          </div>
          <button className="btn btn-primary w-full" style={{ marginTop: 16 }}>Upload Resume for Analysis</button>
        </motion.div>

        {/* Job Matches */}
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
            <div>
              <h3 style={{ fontWeight: 700, marginBottom: 4 }}>Job Match Analysis</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Based on your profile</p>
            </div>
            <Target size={22} style={{ color: 'var(--secondary)' }} />
          </div>
          {demoAnalysis.jobMatches.map((job, i) => (
            <motion.div key={job.title} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1 }} style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{job.title}</span>
                <span style={{ fontWeight: 700, color: job.match >= 85 ? 'var(--success)' : 'var(--warning)' }}>{job.match}%</span>
              </div>
              <div className="progress-bar" style={{ marginBottom: 6 }}>
                <motion.div style={{ height: '100%', background: job.match >= 85 ? 'var(--gradient-success)' : 'var(--gradient-gold)', borderRadius: 999, width: `${job.match}%` }} initial={{ width: 0 }} animate={{ width: `${job.match}%` }} transition={{ duration: 1, delay: 0.4 + i * 0.1 }} />
              </div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Missing:</span>
                {job.missing.map(m => <span key={m} className="badge badge-danger" style={{ fontSize: '0.65rem' }}>{m}</span>)}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Career Tools Grid */}
      <div className="grid-4">
        {[
          { icon: MessageSquare, label: 'AI Career Coach', desc: 'Get personalized career advice', color: '#8B5CF6', action: 'Start Chat' },
          { icon: TrendingUp, label: 'Skill Gap Analysis', desc: 'Identify what skills you need', color: '#06B6D4', action: 'Analyze' },
          { icon: Briefcase, label: 'Mock Interview', desc: 'Practice with AI interviewer', color: '#10B981', action: 'Start Practice' },
          { icon: FileText, label: 'Portfolio Generator', desc: 'Auto-generate your portfolio', color: '#F59E0B', action: 'Generate' },
        ].map(({ icon: Icon, label, desc, color, action }) => (
          <motion.div key={label} className="card card-hover" whileHover={{ y: -3 }} style={{ cursor: 'pointer', textAlign: 'center', padding: 24 }}>
            <div style={{ width: 48, height: 48, background: `${color}20`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', border: `1px solid ${color}30` }}>
              <Icon size={24} style={{ color }} />
            </div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 12 }}>{desc}</div>
            <button className="btn btn-secondary btn-sm w-full">{action}</button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
