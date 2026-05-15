'use client';

import { useRef, type DragEvent } from 'react';

interface Props {
  label: string;
  accept: string;
  file: File | null;
  onChange: (file: File | null) => void;
}

export default function FileDropZone({ label, accept, file, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) onChange(dropped);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
        className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
      >
        {file ? (
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-700 truncate">{file.name}</span>
            <button
              type="button"
              onClick={e => { e.stopPropagation(); onChange(null); }}
              className="text-slate-400 hover:text-red-500 ml-2 text-lg leading-none"
            >×</button>
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            Drop image here or <span className="text-blue-500 font-medium">browse</span>
          </p>
        )}
      </div>
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={e => onChange(e.target.files?.[0] ?? null)} />
    </div>
  );
}
