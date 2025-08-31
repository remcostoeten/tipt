import Link from 'next/link';
import { getNoteById } from '@/app/actions';
import { notFound } from 'next/navigation';

interface NotePageProps {
  params: {
    id: string;
  };
}

export default async function NotePage({ params }: NotePageProps) {
  const note = await getNoteById(params.id);

  if (!note) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Link 
              href="/" 
              className="text-blue-600 hover:text-blue-800 text-sm font-medium mb-2 inline-block"
            >
              ← Back to Notes
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Note {note.id.slice(0, 8)}</h1>
          </div>
          <div className="flex gap-3">
            <Link 
              href={`/note/${note.id}/edit`}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Edit Note
            </Link>
            <Link 
              href="/new" 
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Create New
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="mb-6">
            <div className="text-sm text-gray-500 mb-2">
              Created: {new Date(note.createdAt).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500">
              Updated: {new Date(note.updatedAt).toLocaleString()}
            </div>
          </div>

          <div className="prose max-w-none">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Content</h2>
            <div className="bg-gray-50 rounded-lg p-4 border">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                {note.document && typeof note.document === 'object' 
                  ? JSON.stringify(note.document, null, 2)
                  : 'No content'
                }
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
