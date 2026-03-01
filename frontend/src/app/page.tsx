'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '../components/Sidebar';
import Editor from '../components/Editor';

export default function Home() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      <Sidebar onSelect={setSelectedId} selectedId={selectedId} />
      <div className="flex-1 flex flex-col">
        {selectedId ? (
          <Editor key={selectedId} documentId={selectedId} />
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500 flex-col">
            <h1 className="text-3xl mb-4 font-semibold text-gray-400">Select or create a note</h1>
            <p>Welcome to your personal documentation platform.</p>
          </div>
        )}
      </div>
    </div>
  );
}
