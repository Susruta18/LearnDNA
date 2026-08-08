import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, PlayCircle, BookOpen, ArrowLeft, Trophy, Flame } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const MOCK_DAY_DATA: Record<string, any> = {
  '12': {
    title: 'Advanced State Management',
    description: 'Today we dive deep into Zustand and Context API for global state management.',
    xpReward: 250,
    tasks: [
      { id: 1, type: 'video', title: 'Understanding Global State', duration: '15 min', completed: true },
      { id: 2, type: 'article', title: 'Zustand vs Redux', duration: '10 min', completed: false },
      { id: 3, type: 'practice', title: 'Build a Theme Switcher', duration: '30 min', completed: false },
    ]
  },
  '1': {
    title: 'Welcome to LearnDNA',
    description: 'Your very first day! Let\'s set up your environment and write your first lines of code.',
    xpReward: 100,
    tasks: [
      { id: 1, type: 'video', title: 'Platform Orientation', duration: '5 min', completed: false },
      { id: 2, type: 'practice', title: 'Hello World Exercise', duration: '15 min', completed: false },
    ]
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export default function DayPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  // Default to generic day if not mocked
  const dayData = MOCK_DAY_DATA[id || ''] || {
    title: `Day ${id} Mission`,
    description: 'Continue your learning journey with today\'s specific tasks.',
    xpReward: 150,
    tasks: [
      { id: 1, type: 'video', title: 'Daily Concept Review', duration: '10 min', completed: false },
      { id: 2, type: 'practice', title: 'Coding Challenge', duration: '20 min', completed: false },
    ]
  };

  const [tasks, setTasks] = useState(dayData.tasks);
  const completedCount = tasks.filter((t: any) => t.completed).length;
  const progress = (completedCount / tasks.length) * 100;
  const allDone = completedCount === tasks.length;

  const toggleTask = (taskId: number) => {
    setTasks(tasks.map((t: any) => t.id === taskId ? { ...t, completed: !t.completed } : t));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'video': return <PlayCircle size={20} className="text-purple-400" />;
      case 'article': return <BookOpen size={20} className="text-blue-400" />;
      default: return <CheckCircle size={20} className="text-green-400" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button 
        onClick={() => navigate('/dashboard')}
        className="flex items-center gap-2 text-[color:var(--text-secondary)] hover:text-white transition-colors"
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      <motion.div 
        initial="hidden" animate="visible" variants={fadeUp}
        className="glass-panel p-6 sm:p-8 rounded-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Flame size={120} />
        </div>
        
        <div className="relative z-10">
          <div className="inline-block px-3 py-1 rounded-full bg-[color:var(--primary-dark)] text-white text-sm font-semibold mb-4">
            Day {id}
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">{dayData.title}</h1>
          <p className="text-[color:var(--text-secondary)] max-w-2xl text-lg mb-8">
            {dayData.description}
          </p>

          <div className="flex items-center gap-4 mb-8 bg-[color:var(--surface-1)] p-4 rounded-xl border border-[color:var(--border)]">
            <div className="flex-1">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-[color:var(--text-secondary)]">Daily Progress</span>
                <span className="text-white font-medium">{Math.round(progress)}%</span>
              </div>
              <div className="h-2 bg-[color:var(--surface-2)] rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-gradient-to-r from-[color:var(--primary)] to-blue-500 rounded-full"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 bg-[color:var(--surface-2)] px-4 py-2 rounded-lg border border-[color:var(--border)]">
              <Trophy size={18} className="text-yellow-400" />
              <span className="text-white font-bold">+{dayData.xpReward} XP</span>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-white mb-4">Today's Tasks</h3>
            {tasks.map((task: any, index: number) => (
              <motion.div 
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => toggleTask(task.id)}
                className={`p-4 rounded-xl border flex items-center gap-4 cursor-pointer transition-all ${
                  task.completed 
                    ? 'bg-[color:var(--surface-1)] border-green-500/30' 
                    : 'bg-[color:var(--surface-2)] border-[color:var(--border)] hover:border-[color:var(--primary-light)]'
                }`}
              >
                <div className={`p-2 rounded-lg ${task.completed ? 'bg-green-500/20 text-green-400' : 'bg-[color:var(--surface-1)]'}`}>
                  {task.completed ? <CheckCircle size={20} /> : getIcon(task.type)}
                </div>
                <div className="flex-1">
                  <h4 className={`font-medium ${task.completed ? 'text-[color:var(--text-secondary)] line-through' : 'text-white'}`}>
                    {task.title}
                  </h4>
                  <p className="text-sm text-[color:var(--text-secondary)]">{task.duration}</p>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  task.completed ? 'border-green-500 bg-green-500' : 'border-[color:var(--text-secondary)]'
                }`}>
                  {task.completed && <CheckCircle size={14} className="text-white" />}
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: allDone ? 1 : 0.5 }}
            className="mt-8 pt-6 border-t border-[color:var(--border)] flex justify-end"
          >
            <button 
              disabled={!allDone}
              className={`px-8 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                allDone 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:scale-105 shadow-[0_0_20px_rgba(16,185,129,0.3)]' 
                  : 'bg-[color:var(--surface-2)] text-[color:var(--text-secondary)] cursor-not-allowed'
              }`}
            >
              {allDone ? 'Complete Day & Claim XP' : 'Finish tasks to complete day'}
              {allDone && <Flame size={18} />}
            </button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
