import React, { useState } from 'react';
import { Plus, Trash2, Pin } from 'lucide-react';

const NotesApp = () => {
  const [notes, setNotes] = useState([
    {
      id: 1,
      title: 'Project Ideas',
      content: 'Build an advanced AI-powered task management system with neural networks',
      pinned: true,
    },
    {
      id: 2,
      title: 'Meeting Notes',
      content: 'Discussed quarterly targets and deliverables. Next meeting: Friday 2 PM',
      pinned: false,
    },
    {
      id: 3,
      title: 'Code Snippets',
      content: 'Useful React patterns and TailwindCSS utilities for future reference',
      pinned: false,
    },
  ]);
  const [newNote, setNewNote] = useState({ title: '', content: '' });

  const addNote = () => {
    if (newNote.title.trim() && newNote.content.trim()) {
      setNotes([
        ...notes,
        { id: Date.now(), title: newNote.title, content: newNote.content, pinned: false }
      ]);
      setNewNote({ title: '', content: '' });
    }
  };

  const togglePin = (id) => {
    setNotes(notes.map(note =>
      note.id === id ? { ...note, pinned: !note.pinned } : note
    ));
  };

  const deleteNote = (id) => {
    setNotes(notes.filter(note => note.id !== id));
  };

  const pinnedNotes = notes.filter(n => n.pinned);
  const otherNotes = notes.filter(n => !n.pinned);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-cyan-300 mb-2">Notes</h1>
        <p className="text-cyan-300/60">Create and organize your thoughts</p>
      </div>

      {/* New Note Form */}
      <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-slate-800/40 via-slate-900/60 to-slate-800/40 border border-cyan-400/30">
        <input
          type="text"
          value={newNote.title}
          onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
          placeholder="Note title..."
          className="w-full bg-slate-800/50 border border-cyan-400/30 rounded-lg px-4 py-3 text-cyan-300 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300 font-semibold"
        />
        <textarea
          value={newNote.content}
          onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
          onKeyDown={(e) => {
            if (e.ctrlKey && e.key === 'Enter') {
              addNote();
            }
          }}
          placeholder="Write your note... (Ctrl+Enter to save)"
          className="w-full h-20 bg-slate-800/50 border border-cyan-400/30 rounded-lg px-4 py-3 text-cyan-300 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300 resize-none"
        />
        <div className="flex justify-end">
          <button
            onClick={addNote}
            className="px-6 py-2 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 flex items-center gap-2"
          >
            <Plus size={18} />
            Add Note
          </button>
        </div>
      </div>

      {/* Pinned Notes */}
      {pinnedNotes.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-cyan-300 font-bold flex items-center gap-2">
            <Pin size={18} />
            Pinned
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pinnedNotes.map(note => (
              <div
                key={note.id}
                className="p-4 rounded-lg bg-gradient-to-br from-cyan-400/10 to-blue-600/10 border border-cyan-400/50 hover:border-cyan-400/80 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-cyan-300 font-bold flex-1">{note.title}</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => togglePin(note.id)}
                      className="text-cyan-400"
                    >
                      <Pin size={16} />
                    </button>
                    <button
                      onClick={() => deleteNote(note.id)}
                      className="text-cyan-300/40 hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="text-cyan-300/70 text-sm">{note.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Other Notes */}
      {otherNotes.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-cyan-300 font-bold">All Notes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {otherNotes.map(note => (
              <div
                key={note.id}
                className="p-4 rounded-lg bg-slate-800/40 border border-cyan-400/30 hover:border-cyan-400/60 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-cyan-300 font-bold flex-1">{note.title}</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => togglePin(note.id)}
                      className="text-cyan-300/40 hover:text-cyan-400"
                    >
                      <Pin size={16} />
                    </button>
                    <button
                      onClick={() => deleteNote(note.id)}
                      className="text-cyan-300/40 hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="text-cyan-300/70 text-sm">{note.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {notes.length === 0 && (
        <div className="text-center py-12">
          <p className="text-cyan-300/40">No notes yet. Create your first note above!</p>
        </div>
      )}
    </div>
  );
};

export default NotesApp;
