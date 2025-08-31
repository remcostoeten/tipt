import Link from 'next/link';
import { getNotes } from './actions';

export default async function Home() {
  const { data: notes } = await getNotes(1, 10);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Notes</h1>
          <Link 
            href="/new" 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Create New Note
          </Link>
        </div>

        {notes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📝</div>
            <h2 className="text-xl font-semibold text-gray-600 mb-2">No notes yet</h2>
            <p className="text-gray-500 mb-6">Create your first note to get started</p>
            <Link 
              href="/new" 
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
            >
              Create Your First Note
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {notes.map((note) => (
              <div 
                key={note.id} 
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Note {note.id.slice(0, 8)}
                    </h3>
                    <div className="text-sm text-gray-500 mb-3">
                      Created: {new Date(note.createdAt).toLocaleDateString()}
                    </div>
                    <div className="text-gray-700 line-clamp-3">
                      {note.document && typeof note.document === 'object' 
                        ? JSON.stringify(note.document).slice(0, 200) + '...'
                        : 'No content'
                      }
                    </div>
                  </div>
                  <Link 
                    href={`/note/${note.id}`}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
