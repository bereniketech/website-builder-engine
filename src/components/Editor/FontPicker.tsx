'use client';

import { useState } from 'react';

const GOOGLE_FONTS = [
  { family: 'Inter', category: 'sans-serif' },
  { family: 'Playfair Display', category: 'serif' },
  { family: 'Space Grotesk', category: 'sans-serif' },
  { family: 'Outfit', category: 'sans-serif' },
  { family: 'DM Sans', category: 'sans-serif' },
  { family: 'Fraunces', category: 'serif' },
  { family: 'Syne', category: 'sans-serif' },
  { family: 'Cormorant Garamond', category: 'serif' },
  { family: 'Manrope', category: 'sans-serif' },
  { family: 'Bebas Neue', category: 'display' },
  { family: 'Cabinet Grotesk', category: 'sans-serif' },
  { family: 'General Sans', category: 'sans-serif' },
];

interface Props {
  onFontChange: (family: string, googleFontsUrl: string) => void;
}

export default function FontPicker({ onFontChange }: Props) {
  const [selected, setSelected] = useState('Inter');

  const buildFontUrl = (family: string) => {
    const param = family.replace(/ /g, '+');
    return `https://fonts.googleapis.com/css2?family=${param}:wght@400;500;600;700&display=swap`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const family = e.target.value;
    setSelected(family);
    onFontChange(family, buildFontUrl(family));
  };

  return (
    <select
      value={selected}
      onChange={handleChange}
      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {GOOGLE_FONTS.map(f => (
        <option key={f.family} value={f.family}>{f.family} ({f.category})</option>
      ))}
    </select>
  );
}
