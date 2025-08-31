import { noteRepository, type Note, type CreateNoteInput, type UpdateNoteInput } from '@/server/db/repositories/note.repository';
import type { PaginatedResult } from '@/server/db/abstract';

export class NoteService {
  // Create a new note
  async createNote(data: CreateNoteInput): Promise<Note> {
    return noteRepository.create(data);
  }

  // Get note by ID
  async getNoteById(id: string): Promise<Note | null> {
    return noteRepository.findById(id);
  }

  // Get all notes with pagination
  async getNotes(page: number = 1, limit: number = 10): Promise<PaginatedResult<Note>> {
    return noteRepository.findPaginated(page, limit, {
      orderBy: {
        field: 'createdAt',
        direction: 'desc',
      },
    });
  }

  // Search notes by content
  async searchNotes(term: string, page: number = 1, limit: number = 10): Promise<PaginatedResult<Note>> {
    return noteRepository.findPaginated(page, limit, {
      search: {
        fields: ['document'],
        term,
      },
      orderBy: {
        field: 'createdAt',
        direction: 'desc',
      },
    });
  }

  // Get recent notes
  async getRecentNotes(limit: number = 10): Promise<Note[]> {
    return noteRepository.findRecent(limit);
  }

  // Update note
  async updateNote(id: string, data: UpdateNoteInput): Promise<Note | null> {
    return noteRepository.updateById(id, data);
  }

  // Delete note
  async deleteNote(id: string): Promise<boolean> {
    return noteRepository.deleteById(id);
  }

  // Get note count
  async getNoteCount(): Promise<number> {
    return noteRepository.count();
  }

  // Check if note exists
  async noteExists(id: string): Promise<boolean> {
    return noteRepository.exists({ id });
  }
}

// Export singleton instance
export const noteService = new NoteService();
