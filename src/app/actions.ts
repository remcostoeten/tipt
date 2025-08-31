'use server'

import { noteService } from "@/modules/notes/services/note.service";

type Note = {
  document: object
}

export async function createNote(note: Note) {
  return noteService.createNote(note);
}

export async function getNotes(page: number = 1, limit: number = 10) {
  return noteService.getNotes(page, limit);
}

export async function getNoteById(id: string) {
  return noteService.getNoteById(id);
}

export async function searchNotes(term: string, page: number = 1, limit: number = 10) {
  return noteService.searchNotes(term, page, limit);
}

export async function updateNote(id: string, data: { document?: object }) {
  return noteService.updateNote(id, data);
}

export async function deleteNote(id: string) {
  return noteService.deleteNote(id);
}