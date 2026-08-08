import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Plus, Save, Trash2, FileText } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function NotesPage() {
  const { token } = useAuthStore();
  const [notes, setNotes] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [aiSummarizing, setAiSummarizing] = useState(false);
  const [summary, setSummary] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchNotes = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/notes/me`, { headers: { Authorization: `Bearer ${token}` } });
      setNotes(data.notes || []);
      if (data.notes && data.notes.length > 0 && !selected) {
        setSelected(data.notes[0]);
      }
    } catch (err) {
      toast.error('Failed to load notes');
    } finally {
      setLoading(false);
    }
  }, [token, selected]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const createNote = async () => {
    try {
      const { data } = await axios.post(`${API_URL}/api/notes`, { title: 'New Note', content: '', source: 'manual' }, { headers: { Authorization: `Bearer ${token}` } });
      setNotes(ns => [data.note, ...ns]);
      setSelected(data.note);
      toast.success('Note created');
    } catch (err) {
      toast.error('Failed to create note');
    }
  };

  const updateNoteField = (field: string, value: string) => {
    setNotes(ns => ns.map(n => n._id === selected._id ? { ...n, [field]: value } : n));
    setSelected((s: any) => ({ ...s, [field]: value }));
  };

  const saveNote = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const { data } = await axios.put(`${API_URL}/api/notes/${selected._id}`, { title: selected.title, content: selected.content, topic: selected.topic }, { headers: { Authorization: `Bearer ${token}` } });
      setNotes(ns => ns.map(n => n._id === selected._id ? data.note : n));
      toast.success('Note saved');
    } catch (err) {
      toast.error('Failed to save note');
    } finally {
      setSaving(false);
    }
  };

  const deleteNote = async () => {
    if (!selected) return;
    if (!window.confirm('Delete this note?')) return;
    try {
      await axios.delete(`${API_URL}/api/notes/${selected._id}`, { headers: { Authorization: `Bearer ${token}` } });
      const updated = notes.filter(n => n._id !== selected._id);
      setNotes(updated);
      setSelected(updated.length > 0 ? updated[0] : null);
      toast.success('Note deleted');
    } catch (err) {
      toast.error('Failed to delete note');
    }
  };

  const summarize = async () => {
    if (!selected?.content) { toast.error('Write some notes first'); return; }
    setAiSummarizing(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/ai/summarize`, { content: selected.content, type: 'notes' }, { headers: { Authorization: `Bearer ${token}` } });
      setSummary(data.summary || '');
      toast.success('AI summary generated!');
    } catch { toast.error('Summarization failed'); }
    setAiSummarizing(false);
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 128px)', gap: 16 }}>
      {/* Sidebar */}
      <div style={{ width: 260, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button className="btn btn-primary w-full" onClick={createNote} style={{ gap: 6, flexShrink: 0 }}>
          <Plus size={14} /> New Note
        </button>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {loading ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
          ) : notes.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>No notes yet. Create one!</div>
          ) : notes.map(note => (
            <motion.div key={note._id} onClick={() => { setSelected(note); setSummary(''); }} whileHover={{ x: 3 }}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', cursor: 'pointer', border: '1px solid', transition: 'all 0.2s',
                borderColor: selected?._id === note._id ? 'var(--primary)' : 'var(--border)',
                background: selected?._id === note._id ? 'hsla(258,90%,66%,0.1)' : 'var(--surface)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{note.title || 'Untitled Note'}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{note.topic || 'No topic'}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Editor */}
      {selected ? (
        <motion.div key={selected._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
          {/* Toolbar */}
          <div style={{ display: 'flex', gap: 8, padding: '12px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0, alignItems: 'center' }}>
            <input style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}
              value={selected.title} onChange={e => updateNoteField('title', e.target.value)} placeholder="Note title..." />
            
            <button className="btn btn-ghost btn-sm" onClick={saveNote} disabled={saving} style={{ gap: 4, flexShrink: 0, color: 'var(--primary)' }}>
              <Save size={14} /> {saving ? 'Saving...' : 'Save'}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={summarize} disabled={aiSummarizing} style={{ gap: 4, flexShrink: 0 }}>
              <Sparkles size={14} /> {aiSummarizing ? 'Summarizing...' : 'AI Summary'}
            </button>
            <button className="btn btn-ghost btn-sm" style={{ gap: 4, color: 'var(--danger)', flexShrink: 0 }} onClick={deleteNote}>
              <Trash2 size={14} />
            </button>
          </div>
          {/* Editor area */}
          <textarea
            value={selected.content}
            onChange={e => updateNoteField('content', e.target.value)}
            placeholder="Start writing your notes... (Markdown supported)"
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', padding: '20px', color: 'var(--text-primary)', fontSize: '0.9rem', fontFamily: 'var(--font-body)', lineHeight: 1.8, resize: 'none' }}
          />
          {/* AI Summary panel */}
          {summary && (
            <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', background: 'hsla(258,90%,66%,0.05)', maxHeight: 200, overflowY: 'auto' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-light)', marginBottom: 8 }}>🤖 AI Summary</div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{summary}</p>
            </div>
          )}
        </motion.div>
      ) : (
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
          <FileText size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
          <h3>Select or create a note to start writing</h3>
        </div>
      )}
    </div>
  );
}
