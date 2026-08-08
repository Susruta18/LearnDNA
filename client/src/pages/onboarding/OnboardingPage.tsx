import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Dna, ArrowRight, ArrowLeft, Check } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const steps = [
  { title: 'What are your interests?', subtitle: 'Select all that apply — we use this to personalize your roadmap' },
  { title: 'What\'s your career goal?', subtitle: 'Where do you want to be in the next 6-12 months?' },
  { title: 'What\'s your current level?', subtitle: 'Be honest — this helps us set the right starting point' },
  { title: 'When do you study best?', subtitle: 'We\'ll send reminders and schedule missions around your peak hours' },
  { title: 'How much time can you commit?', subtitle: 'We\'ll build a realistic roadmap around your schedule' },
];

const interests = ['Web Development', 'Machine Learning', 'Mobile Apps', 'Data Science', 'DevOps / Cloud', 'UI/UX Design', 'Cybersecurity', 'Blockchain', 'Game Development', 'System Design', 'Backend APIs', 'Frontend React'];
const careerGoals = ['Full-Stack Developer', 'AI/ML Engineer', 'Data Scientist', 'DevOps Engineer', 'UX Designer', 'Mobile Developer', 'Backend Engineer', 'Frontend Developer', 'Cybersecurity Analyst', 'Cloud Architect'];
const levels = [
  { id: 'beginner', label: 'Beginner', desc: 'Just starting out, learning the basics' },
  { id: 'intermediate', label: 'Intermediate', desc: 'Know the fundamentals, building projects' },
  { id: 'advanced', label: 'Advanced', desc: 'Experienced, targeting senior roles' },
];
const studyTimes = [
  { id: 'morning', label: '🌅 Morning', desc: '6am – 12pm' },
  { id: 'afternoon', label: '☀️ Afternoon', desc: '12pm – 6pm' },
  { id: 'evening', label: '🌆 Evening', desc: '6pm – 10pm' },
  { id: 'night', label: '🌙 Night Owl', desc: '10pm – 2am' },
];
const dailyTimes = [
  { id: '30', label: '30 min', desc: 'Light learner' },
  { id: '60', label: '1 hour', desc: 'Consistent pace' },
  { id: '120', label: '2 hours', desc: 'Accelerated' },
  { id: '180', label: '3+ hours', desc: 'Full sprint' },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    interests: [] as string[],
    careerGoal: '',
    currentLevel: '',
    preferredStudyTime: '',
    dailyGoalMinutes: 60,
  });

  const toggleInterest = (item: string) => {
    setData(d => ({
      ...d,
      interests: d.interests.includes(item) ? d.interests.filter(i => i !== item) : [...d.interests, item]
    }));
  };

  const canProceed = () => {
    if (step === 0) return data.interests.length > 0;
    if (step === 1) return !!data.careerGoal;
    if (step === 2) return !!data.currentLevel;
    if (step === 3) return !!data.preferredStudyTime;
    return true;
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/dna/analyze`, data, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Your Learning DNA has been generated! 🧬');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Could not save profile. Continuing...');
      navigate('/dashboard');
    } finally { setLoading(false); }
  };

  const progress = ((step) / steps.length) * 100;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 48 }}>
        <div style={{ width: 36, height: 36, background: 'var(--gradient-primary)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Dna size={20} color="white" />
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem' }} className="gradient-text">LearnDNA</span>
      </div>

      {/* Progress */}
      <div style={{ width: '100%', maxWidth: 600, marginBottom: 48 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span>Step {step + 1} of {steps.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="progress-bar">
          <motion.div className="progress-fill" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
        </div>
      </div>

      {/* Card */}
      <div style={{ width: '100%', maxWidth: 600 }}>
        <AnimatePresence mode="wait">
          <motion.div key={step}
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35 }}
            className="card"
            style={{ padding: 40 }}
          >
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 8 }}>{steps[step].title}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: '0.9rem' }}>{steps[step].subtitle}</p>

            {/* Step 0: Interests */}
            {step === 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {interests.map(item => (
                  <button key={item} onClick={() => toggleInterest(item)}
                    style={{
                      padding: '8px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', fontWeight: 500,
                      cursor: 'pointer', transition: 'all 0.2s', border: '1px solid',
                      borderColor: data.interests.includes(item) ? 'var(--primary)' : 'var(--border)',
                      background: data.interests.includes(item) ? 'hsla(258,90%,66%,0.15)' : 'var(--surface-2)',
                      color: data.interests.includes(item) ? 'var(--primary-light)' : 'var(--text-secondary)',
                    }}>
                    {data.interests.includes(item) && <Check size={12} style={{ display: 'inline', marginRight: 4 }} />}
                    {item}
                  </button>
                ))}
              </div>
            )}

            {/* Step 1: Career Goal */}
            {step === 1 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {careerGoals.map(goal => (
                  <button key={goal} onClick={() => setData(d => ({ ...d, careerGoal: goal }))}
                    style={{
                      padding: '12px 16px', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 500,
                      cursor: 'pointer', transition: 'all 0.2s', border: '1px solid', textAlign: 'left',
                      borderColor: data.careerGoal === goal ? 'var(--primary)' : 'var(--border)',
                      background: data.careerGoal === goal ? 'hsla(258,90%,66%,0.15)' : 'var(--surface-2)',
                      color: data.careerGoal === goal ? 'var(--primary-light)' : 'var(--text-secondary)',
                    }}>
                    {data.careerGoal === goal && '✓ '}{goal}
                  </button>
                ))}
              </div>
            )}

            {/* Step 2: Current Level */}
            {step === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {levels.map(({ id, label, desc }) => (
                  <button key={id} onClick={() => setData(d => ({ ...d, currentLevel: id }))}
                    style={{
                      padding: '16px 20px', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', fontWeight: 500,
                      cursor: 'pointer', transition: 'all 0.2s', border: '1px solid', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      borderColor: data.currentLevel === id ? 'var(--primary)' : 'var(--border)',
                      background: data.currentLevel === id ? 'hsla(258,90%,66%,0.15)' : 'var(--surface-2)',
                    }}>
                    <div>
                      <div style={{ fontWeight: 700, color: data.currentLevel === id ? 'var(--primary-light)' : 'var(--text-primary)' }}>{label}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>
                    </div>
                    {data.currentLevel === id && <Check size={18} style={{ color: 'var(--primary)' }} />}
                  </button>
                ))}
              </div>
            )}

            {/* Step 3: Study Time */}
            {step === 3 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {studyTimes.map(({ id, label, desc }) => (
                  <button key={id} onClick={() => setData(d => ({ ...d, preferredStudyTime: id }))}
                    style={{
                      padding: '20px', borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all 0.2s', border: '1px solid', textAlign: 'center',
                      borderColor: data.preferredStudyTime === id ? 'var(--primary)' : 'var(--border)',
                      background: data.preferredStudyTime === id ? 'hsla(258,90%,66%,0.15)' : 'var(--surface-2)',
                    }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{label.split(' ')[0]}</div>
                    <div style={{ fontWeight: 700, color: data.preferredStudyTime === id ? 'var(--primary-light)' : 'var(--text-primary)', fontSize: '0.875rem' }}>{label.split(' ').slice(1).join(' ')}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 4: Daily commitment */}
            {step === 4 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {dailyTimes.map(({ id, label, desc }) => (
                  <button key={id} onClick={() => setData(d => ({ ...d, dailyGoalMinutes: parseInt(id) }))}
                    style={{
                      padding: '20px', borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all 0.2s', border: '1px solid', textAlign: 'center',
                      borderColor: data.dailyGoalMinutes === parseInt(id) ? 'var(--primary)' : 'var(--border)',
                      background: data.dailyGoalMinutes === parseInt(id) ? 'hsla(258,90%,66%,0.15)' : 'var(--surface-2)',
                    }}>
                    <div style={{ fontSize: '1.3rem', fontWeight: 800, color: data.dailyGoalMinutes === parseInt(id) ? 'var(--primary-light)' : 'var(--text-primary)' }}>{label}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{desc}</div>
                  </button>
                ))}
              </div>
            )}

            {/* Navigation */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 36 }}>
              <button className="btn btn-ghost" onClick={() => step > 0 ? setStep(s => s - 1) : navigate('/')}
                style={{ gap: 6 }}>
                <ArrowLeft size={16} /> Back
              </button>
              <button
                className="btn btn-primary"
                disabled={!canProceed() || loading}
                onClick={() => step < steps.length - 1 ? setStep(s => s + 1) : handleFinish()}
                style={{ gap: 6 }}
              >
                {step === steps.length - 1 ? (loading ? 'Generating DNA...' : 'Generate My DNA 🧬') : 'Continue'}
                {step < steps.length - 1 && <ArrowRight size={16} />}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
