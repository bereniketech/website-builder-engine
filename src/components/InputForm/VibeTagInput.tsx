'use client';

import { useState, type KeyboardEvent } from 'react';

const SUGGESTED_VIBES = ['luxury', 'minimal', 'bold', 'cinematic', 'professional', 'modern', 'dark', 'clean', 'elegant', 'brutal'];

interface Props {
  value: string[];
  onChange: (tags: string[]) => void;
}

export default function VibeTagInput({ value, onChange }: Props) {
  const [input, setInput] = useState('');

  const addTag = (tag: string) => {
    const trimmed = tag.trim().toLowerCase();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setInput('');
  };

  const removeTag = (tag: string) => onChange(value.filter(t => t !== tag));

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    } else if (e.key === 'Backspace' && !input && value.length > 0) {
      removeTag(value[value.length - 1]);
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        Vibe Words
        <span className="ml-1 font-normal text-slate-400">(describe the feeling)</span>
      </label>

      <div className="min-h-[42px] flex flex-wrap gap-2 rounded-lg border border-slate-300 px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500">
        {value.map(tag => (
          <span key={tag} className="flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-sm font-medium">
            {tag}
            <button type="button" onClick={() => removeTag(tag)} className="text-blue-400 hover:text-blue-700 ml-1">×</button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => input && addTag(input)}
          placeholder={value.length === 0 ? "luxury, minimal, bold..." : ''}
          className="flex-1 min-w-[120px] outline-none text-sm bg-transparent"
        />
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {SUGGESTED_VIBES.filter(v => !value.includes(v)).map(vibe => (
          <button
            key={vibe}
            type="button"
            onClick={() => addTag(vibe)}
            className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-500 hover:bg-slate-50 hover:border-slate-300 transition-colors"
          >
            + {vibe}
          </button>
        ))}
      </div>
    </div>
  );
}
