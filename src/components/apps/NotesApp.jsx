import React, { useEffect, useRef, useState } from 'react';
import { ListChecks, Loader2, Plus, Sparkles, Trash2, Wand2 } from 'lucide-react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { useNotes } from '../../hooks/useNotes';

const toolbarOptions = [
  [{ header: [1, 2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ script: 'sub' }, { script: 'super' }],
  [{ indent: '-1' }, { indent: '+1' }],
  [{ color: [] }, { background: [] }],
  ['link', 'blockquote', 'code-block'],
  ['clean'],
];

const aiActionPrompts = {
  summarize: (text) => `Summarize this note concisely:\n\n${text}`,
  improve: (text) => `Improve the writing quality and clarity of this note. Preserve formatting.\n\n${text}`,
  tasks: (text) => `Extract actionable tasks from this note as a short bullet list:\n\n${text}`,
};

const API_URL = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');

const NotesApp = () => {
  const { notes, selectedId, selectedNote, setSelectedId, createNote, updateNote, deleteNote } = useNotes();
  const editorRef = useRef(null);
  const quillRef = useRef(null);
  const lastLoadedId = useRef(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const [aiError, setAiError] = useState('');

  // Initialize Quill once
  useEffect(() => {
    if (!editorRef.current || quillRef.current) return;
    const quill = new Quill(editorRef.current, {
      theme: 'snow',
      placeholder: 'Start typing your note...',
      modules: { toolbar: toolbarOptions },
    });
    quillRef.current = quill;
  }, []);

  // Wire text-change to state with current selectedId
  useEffect(() => {
    const quill = quillRef.current;
    if (!quill) return;
    const handler = () => {
      if (!selectedId) return;
      updateNote(selectedId, { content: quill.root.innerHTML });
    };

    quill.on('text-change', handler);
    return () => {
      quill.off('text-change', handler);
    };
  }, [selectedId, updateNote]);

  // Sync selected note into editor (only when selection changes)
  useEffect(() => {
    const quill = quillRef.current;
    if (!quill) return;

    // Clear when no note is selected
    if (!selectedId) {
      quill.setContents([]);
      lastLoadedId.current = null;
      return;
    }

    if (lastLoadedId.current === selectedId) return;

    const html = selectedNote?.content || '';
    quill.clipboard.dangerouslyPasteHTML(0, html, 'silent');
    quill.setSelection(quill.getLength(), quill.getLength());
    lastLoadedId.current = selectedId;
  }, [selectedId, selectedNote]);

  const handleCreate = () => {
    setAiMessage('');
    setAiError('');
    createNote();
  };

  const handleDelete = () => {
    if (!selectedId) return;
    deleteNote(selectedId);
    setAiMessage('');
    setAiError('');
  };

  const runAi = async (action) => {
    if (!selectedNote) return;
    setAiLoading(true);
    setAiMessage('');
    setAiError('');
    try {
      const text = (quillRef.current?.getText() || '').trim() || 'No content';
      const promptBuilder = aiActionPrompts[action];
      if (!promptBuilder) throw new Error('Unknown action');
      const prompt = promptBuilder(text);

      const response = await fetch(`${API_URL}/api/ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const raw = await response.text();
      let data = null;
      try {
        data = JSON.parse(raw);
      } catch (err) {
        // fall through
      }

      if (!response.ok) {
        throw new Error((data && data.message) || raw || 'AI request failed');
      }

      const reply = (data && (data.reply || data.text)) || raw || 'No response';

      if (action === 'improve') {
        // Replace content with improved text
        if (quillRef.current) {
          quillRef.current.root.innerHTML = reply;
        }
        updateNote(selectedId, { content: reply });
        setAiMessage('Writing improved and updated in the note.');
      } else if (action === 'tasks') {
        setAiMessage(`Tasks extracted:\n${reply}`);
      } else {
        setAiMessage(reply);
      }
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    const d = new Date(timestamp);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <div className="flex h-full gap-4">
      {/* Left list */}
      <div className="w-72 flex-shrink-0 rounded-xl border border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-cyan-200">Notes</h2>
            <p className="text-xs text-cyan-300/60">Local drafts (saved automatically)</p>
          </div>
          <button
            onClick={handleCreate}
            className="p-2 rounded-lg bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan-500/40 transition-all"
            title="New note"
          >
            <Plus size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-auto space-y-2 pr-1 custom-scrollbar">
          {notes.map((note) => {
            const isActive = note.id === selectedId;
            return (
              <button
                key={note.id}
                onClick={() => setSelectedId(note.id)}
                className={`w-full text-left px-3 py-2 rounded-lg border transition-all ${
                  isActive
                    ? 'border-cyan-400/60 bg-cyan-400/10 text-cyan-50'
                    : 'border-cyan-400/10 bg-slate-800/40 text-cyan-200 hover:border-cyan-400/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold line-clamp-1">{note.title || 'Untitled'}</span>
                  <span className="text-[11px] text-cyan-300/50">{formatDate(note.updatedAt)}</span>
                </div>
                <p className="text-xs text-cyan-300/70 line-clamp-2" dangerouslySetInnerHTML={{ __html: note.content || 'Empty note' }} />
              </button>
            );
          })}

          {notes.length === 0 && (
            <div className="text-center text-cyan-300/50 text-sm">No notes yet. Create one to start.</div>
          )}
        </div>

        <button
          onClick={handleDelete}
          disabled={!selectedId}
          className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-red-500/40 text-red-300 hover:bg-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <Trash2 size={16} /> Delete
        </button>
      </div>

      {/* Editor + AI */}
      <div className="flex-1 rounded-xl border border-cyan-500/20 bg-slate-900/50 backdrop-blur-xl p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <input
            type="text"
            value={selectedNote?.title || ''}
            onChange={(e) => selectedId && updateNote(selectedId, { title: e.target.value })}
            placeholder="Note title"
            className="flex-1 bg-slate-800/60 border border-cyan-400/30 rounded-lg px-4 py-2 text-cyan-100 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/70 focus:ring-1 focus:ring-cyan-400/30"
          />

          <div className="flex items-center gap-2">
            <button
              onClick={() => runAi('summarize')}
              disabled={!selectedId || aiLoading}
              className="px-3 py-2 rounded-lg border border-cyan-400/40 text-cyan-200 hover:bg-cyan-400/10 disabled:opacity-50 flex items-center gap-2"
            >
              {aiLoading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
              Summarize
            </button>
            <button
              onClick={() => runAi('improve')}
              disabled={!selectedId || aiLoading}
              className="px-3 py-2 rounded-lg border border-cyan-400/40 text-cyan-200 hover:bg-cyan-400/10 disabled:opacity-50 flex items-center gap-2"
            >
              {aiLoading ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
              Improve
            </button>
            <button
              onClick={() => runAi('tasks')}
              disabled={!selectedId || aiLoading}
              className="px-3 py-2 rounded-lg border border-cyan-400/40 text-cyan-200 hover:bg-cyan-400/10 disabled:opacity-50 flex items-center gap-2"
            >
              {aiLoading ? <Loader2 className="animate-spin" size={16} /> : <ListChecks size={16} />}
              Convert to Tasks
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-[360px] rounded-xl border border-cyan-500/20 overflow-hidden bg-slate-950/40">
          <div ref={editorRef} className="h-full quill-dark" />
        </div>

        {(aiMessage || aiError) && (
          <div className={`rounded-lg border px-3 py-2 text-sm ${aiError ? 'border-red-500/40 text-red-200 bg-red-500/5' : 'border-cyan-400/30 text-cyan-100 bg-cyan-400/5'}`}>
            <pre className="whitespace-pre-wrap font-sans text-sm">{aiError || aiMessage}</pre>
          </div>
        )}

        <p className="text-xs text-cyan-300/50">Changes save locally (localStorage). AI actions call /api/ai.</p>
      </div>
    </div>
  );
};

export default NotesApp;
