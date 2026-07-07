import React, { useState } from 'react';
import { Clock, Send, Trash2, Edit } from 'lucide-react';
import type { Note } from '../types';
import { leadService } from '../services/api';
import { Alert } from './ui/Alert';

interface NotesSectionProps {
  leadId: string;
  notes: Note[];
  onNotesUpdated: (notes: Note[]) => void;
}

export const NotesSection: React.FC<NotesSectionProps> = ({ leadId, notes, onNotesUpdated }) => {
  const [newNoteText, setNewNoteText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // States for editing
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editNoteText, setEditNoteText] = useState('');

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    try {
      setIsSubmitting(true);
      setError(null);
      const newNote = await leadService.addNote(leadId, newNoteText, 'System Agent');
      onNotesUpdated([newNote, ...notes]);
      setNewNoteText('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add note');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    
    try {
      await leadService.deleteNote(leadId, noteId);
      onNotesUpdated(notes.filter(n => n.id !== noteId));
    } catch (err: any) {
      alert('Failed to delete note');
    }
  };

  const handleStartEdit = (note: Note) => {
    setEditingNoteId(note.id);
    setEditNoteText(note.text);
  };

  const handleSaveEdit = async () => {
    if (!editingNoteId || !editNoteText.trim()) return;
    
    try {
      const updatedNote = await leadService.editNote(leadId, editingNoteId, editNoteText);
      onNotesUpdated(notes.map(n => n.id === editingNoteId ? updatedNote : n));
      setEditingNoteId(null);
      setEditNoteText('');
    } catch (err: any) {
      alert('Failed to update note');
    }
  };

  return (
    <div className="notes-container">
      <div className="notes-header">
        <h3 className="notes-title">Activity Timeline & Notes</h3>
      </div>

      {error && <Alert message={error} />}

      {/* Add Note Form */}
      <form className="note-form" onSubmit={handleAddNote}>
        <textarea
          className="note-textarea"
          placeholder="Type a new note here..."
          value={newNoteText}
          onChange={(e) => setNewNoteText(e.target.value)}
          disabled={isSubmitting}
        />
        <div className="note-form-actions">
          <button 
            type="submit" 
            className="btn btn-primary btn-sm" 
            disabled={!newNoteText.trim() || isSubmitting}
          >
            {isSubmitting ? 'Adding...' : <><Send size={14} /> Add Note</>}
          </button>
        </div>
      </form>

      {/* Notes List */}
      <div className="notes-list">
        {notes.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', padding: '1rem' }}>
            No notes available for this lead yet.
          </div>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="note-card">
              <div className="note-meta">
                <span className="note-author">{note.createdBy}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Clock size={12} />
                  {new Date(note.createdDate).toLocaleString()}
                </span>
              </div>
              
              {editingNoteId === note.id ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <textarea
                    className="note-textarea"
                    style={{ minHeight: '60px' }}
                    value={editNoteText}
                    onChange={(e) => setEditNoteText(e.target.value)}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => setEditingNoteId(null)}>Cancel</button>
                    <button className="btn btn-primary btn-sm" onClick={handleSaveEdit}>Save</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="note-text">{note.text}</div>
                  <div className="note-actions">
                    <button className="btn btn-secondary btn-icon" onClick={() => handleStartEdit(note)} title="Edit Note">
                      <Edit size={14} />
                    </button>
                    <button className="btn btn-secondary btn-icon" onClick={() => handleDeleteNote(note.id)} title="Delete Note">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
