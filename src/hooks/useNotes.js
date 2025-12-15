import { useCallback, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'neuralos_notes_v1';

const safeParse = (value, fallback) => {
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed;
    return fallback;
  } catch (err) {
    return fallback;
  }
};

export const useNotes = () => {
  const [notes, setNotes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed = safeParse(stored, []);
    setNotes(parsed);
    if (parsed.length > 0) {
      setSelectedId(parsed[0].id);
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const createNote = useCallback(() => {
    const newNote = {
      id: `note-${Date.now()}`,
      title: 'Untitled',
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setNotes((prev) => [newNote, ...prev]);
    setSelectedId(newNote.id);
    return newNote.id;
  }, []);

  const updateNote = useCallback((id, payload) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? {
              ...note,
              ...payload,
              updatedAt: Date.now(),
            }
          : note
      )
    );
  }, []);

  const deleteNote = useCallback((id) => {
    setNotes((prev) => {
      const filtered = prev.filter((note) => note.id !== id);
      if (filtered.length > 0 && id === selectedId) {
        setSelectedId(filtered[0].id);
      } else if (filtered.length === 0) {
        setSelectedId(null);
      }
      return filtered;
    });
  }, [selectedId]);

  const selectedNote = useMemo(
    () => notes.find((n) => n.id === selectedId) || null,
    [notes, selectedId]
  );

  return {
    notes,
    selectedId,
    selectedNote,
    setSelectedId,
    createNote,
    updateNote,
    deleteNote,
  };
};

export default useNotes;
