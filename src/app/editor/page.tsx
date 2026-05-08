'use client';

import dynamic from 'next/dynamic';

// Dynamic import to avoid SSR issues with localStorage
const EditorClient = dynamic(() => import('@/components/Editor/EditorClient'), { ssr: false });

export default function EditorPage() {
  return (
    <main className="h-screen bg-slate-100 flex flex-col overflow-hidden">
      <EditorClient />
    </main>
  );
}
