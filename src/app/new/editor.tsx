'use client'
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const TextEditorClient = dynamic(() => import('./editor-client'), { ssr: false });

interface TextEditorProps {
  initialDocument?: any;
  noteId?: string;
}

export default function TextEditor({ initialDocument, noteId }: TextEditorProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className="flex flex-col items-center min-h-screen px-4 w-full">
        <div className="w-full max-w-4xl mx-auto m-5">
          <div className="animate-pulse">
            <div className="h-96 bg-gray-200 rounded-lg mb-4"></div>
          </div>
        </div>
      </div>
    );
  }

  return <TextEditorClient initialDocument={initialDocument} noteId={noteId} />;
}