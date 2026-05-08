'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import VibeTagInput from './VibeTagInput';
import FileDropZone from './FileDropZone';
import BusinessTypeSelect from './BusinessTypeSelect';
import type { RawInputs, GenerateResponse } from '@/engine/types';

const STYLE_MODES = [
  { value: 'auto', label: 'Auto (from vibe words)' },
  { value: 'standard', label: 'Standard — Clean & Professional' },
  { value: 'cinematic', label: 'Cinematic — Dark & Luxurious' },
  { value: 'neo-brutalist', label: 'Neo-Brutalist — Raw & Bold' },
] as const;

export default function InputForm() {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [inputs, setInputs] = useState<RawInputs & { styleMode?: string }>({
    businessType: '',
    businessName: '',
    textDescription: '',
    vibeWords: [],
    url: '',
    hexColor: '',
    fontName: '',
    videoUrl: '',
  });

  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const hasAnyInput = Boolean(
    inputs.textDescription ||
    (inputs.vibeWords && inputs.vibeWords.length > 0) ||
    inputs.businessType ||
    inputs.url ||
    screenshotFile ||
    logoFile
  );

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAnyInput || isGenerating) return;

    setIsGenerating(true);
    setError(null);

    try {
      const rawInputs: RawInputs = { ...inputs };

      // Convert file uploads to base64
      if (screenshotFile) rawInputs.screenshot = await fileToBase64(screenshotFile);
      if (logoFile) rawInputs.logoFile = await fileToBase64(logoFile);

      // Build InputBundle via classify (done server-side in /api/generate)
      const inputBundle = {
        signals: [],
        styleMode: inputs.styleMode === 'auto' || !inputs.styleMode ? 'standard' : inputs.styleMode,
        conflictLog: [],
        rawInputs,
        resolvedBrand: {
          primaryColor: inputs.hexColor || undefined,
          fontHeading: inputs.fontName || undefined,
          logoUrl: undefined,
        },
        businessContext: {
          type: inputs.businessType || 'general',
          name: inputs.businessName || undefined,
          description: inputs.textDescription || undefined,
        },
      };

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputBundle }),
      });

      if (!response.ok) {
        const data = await response.json() as { error?: string };
        throw new Error(data.error ?? `Generation failed with status ${response.status}`);
      }

      const data = await response.json() as GenerateResponse;

      // Store in localStorage and navigate to editor
      localStorage.setItem('wbe_html', data.html);
      localStorage.setItem('wbe_design_spec', JSON.stringify(data.designSpec));
      localStorage.setItem('wbe_generation_id', data.generationId);

      router.push('/editor');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }, [inputs, screenshotFile, logoFile, hasAnyInput, isGenerating, router]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Business Info */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Your Business</h2>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Business Name</label>
          <input
            type="text"
            placeholder="e.g. Joe's Bistro"
            value={inputs.businessName ?? ''}
            onChange={e => setInputs(p => ({ ...p, businessName: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <BusinessTypeSelect
          value={inputs.businessType ?? ''}
          onChange={v => setInputs(p => ({ ...p, businessType: v }))}
        />

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Describe your business</label>
          <textarea
            rows={3}
            placeholder="What do you do? Who do you serve? What makes you different?"
            value={inputs.textDescription ?? ''}
            onChange={e => setInputs(p => ({ ...p, textDescription: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <VibeTagInput
          value={inputs.vibeWords ?? []}
          onChange={v => setInputs(p => ({ ...p, vibeWords: v }))}
        />
      </div>

      {/* Style & Branding */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Style & Branding</h2>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Style Mode</label>
          <select
            value={inputs.styleMode ?? 'auto'}
            onChange={e => setInputs(p => ({ ...p, styleMode: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {STYLE_MODES.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Brand Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={inputs.hexColor || '#3b82f6'}
                onChange={e => setInputs(p => ({ ...p, hexColor: e.target.value }))}
                className="h-10 w-10 rounded-lg border border-slate-300 cursor-pointer"
              />
              <input
                type="text"
                placeholder="#3b82f6"
                value={inputs.hexColor ?? ''}
                onChange={e => setInputs(p => ({ ...p, hexColor: e.target.value }))}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={7}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Font</label>
            <input
              type="text"
              placeholder="e.g. Playfair Display"
              value={inputs.fontName ?? ''}
              onChange={e => setInputs(p => ({ ...p, fontName: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <FileDropZone
          label="Logo"
          accept="image/*"
          file={logoFile}
          onChange={setLogoFile}
        />
      </div>

      {/* References */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">References (Optional)</h2>

        <FileDropZone
          label="Screenshot / Style Reference"
          accept="image/*"
          file={screenshotFile}
          onChange={setScreenshotFile}
        />

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Reference URL</label>
          <input
            type="url"
            placeholder="https://example.com (site to draw inspiration from)"
            value={inputs.url ?? ''}
            onChange={e => setInputs(p => ({ ...p, url: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Video / Motion Reference URL</label>
          <input
            type="url"
            placeholder="https://youtube.com/... (animation style reference)"
            value={inputs.videoUrl ?? ''}
            onChange={e => setInputs(p => ({ ...p, videoUrl: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={!hasAnyInput || isGenerating}
        className="w-full py-4 px-6 bg-slate-900 text-white font-semibold rounded-xl text-base
          hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed
          transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
      >
        {isGenerating ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
            Generating your website...
          </span>
        ) : 'Generate My Website'}
      </button>

      <p className="text-center text-xs text-slate-400">
        Takes 10–30 seconds · No account needed · You own the result
      </p>
    </form>
  );
}
