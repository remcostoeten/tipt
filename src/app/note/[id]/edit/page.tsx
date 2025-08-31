import Link from 'next/link';
import { getNoteById } from '@/app/actions';
import { notFound } from 'next/navigation';
import dynamic from 'next/dynamic';

const TextEditor = dynamic(() => import('@/app/new/editor'), { ssr: false });

interface EditNotePageProps {
  params: {
    id: string;
  };
}

export default async function EditNotePage({ params }: EditNotePageProps) {
  const note = await getNoteById(params.id);

  if (!note) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="mb-6">
          <Link 
            href={`/note/${note.id}`} 
            className="text-blue-600 hover:text-blue-800 text-sm font-medium mb-2 inline-block"
          >
            ← Back to Note
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Edit Note {note.id.slice(0, 8)}</h1>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <TextEditor initialDocument={note.document} noteId={note.id} />
        </div>
      </div>
    </div>
  );
}
