import { BaseRepository, BaseEntity, CreateEntityInput, UpdateEntityInput } from '../abstract';
import { notes } from '../schema';

// Note-specific types
export interface Note extends BaseEntity {
  document: any;
}

export interface CreateNoteInput extends CreateEntityInput {
  document: any;
}

export interface UpdateNoteInput extends UpdateEntityInput {
  document?: any;
}

// Note repository implementation
export class NoteRepository extends BaseRepository<Note, CreateNoteInput, UpdateNoteInput> {
  protected table = notes;
  protected schema = notes;

  // Note-specific methods
  async findByDocumentContent(content: string): Promise<Note[]> {
    return this.findMany({
      search: {
        fields: ['document'],
        term: content,
      },
    });
  }

  async findRecent(limit: number = 10): Promise<Note[]> {
    return this.findMany({
      limit,
      orderBy: {
        field: 'createdAt',
        direction: 'desc',
      },
    });
  }

  // Override sanitizeData for Note-specific logic
  protected sanitizeData(data: CreateNoteInput | UpdateNoteInput): Record<string, any> {
    const sanitized = super.sanitizeData(data);
    
    // Handle document serialization
    if (sanitized.document && typeof sanitized.document === 'object') {
      sanitized.document = JSON.stringify(sanitized.document);
    }
    
    return sanitized;
  }

  // Override transformResult for Note-specific logic
  protected transformResult(result: any): Note {
    const transformed = super.transformResult(result);
    
    // Handle document deserialization
    if (transformed.document && typeof transformed.document === 'string') {
      try {
        transformed.document = JSON.parse(transformed.document);
      } catch {
        // Keep as string if parsing fails
      }
    }
    
    return transformed;
  }
}

// Export singleton instance
export const noteRepository = new NoteRepository();
