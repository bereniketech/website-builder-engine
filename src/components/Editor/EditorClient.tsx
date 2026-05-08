'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import PreviewIframe from './PreviewIframe';
import InlineEditOverlay from './InlineEditOverlay';
import DeploySection from '@/components/Deploy/DeploySection';
import type { DesignSpec } from '@/engine/types';

type Viewport = 'desktop' | 'mobile';

export default function EditorClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [html, setHtml] = useState<string | null>(null);
  const [currentHtml, setCurrentHtml] = useState<string | null>(null);
  const [designSpec, setDesignSpec] = useState<DesignSpec | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [isConnected, setIsConnected] = useState(false);
  const [iframeRef, setIframeRef] = useState<HTMLIFrameElement | null>(null);

  useEffect(() => {
    // Load generated HTML from localStorage
    const storedHtml = localStorage.getItem('wbe_html');
    const storedSpec = localStorage.getItem('wbe_design_spec');

    if (!storedHtml) {
      router.push('/');
      return;
    }

    setHtml(storedHtml);
    setCurrentHtml(storedHtml);
    if (storedSpec) {
      try { setDesignSpec(JSON.parse(storedSpec)); } catch { /* ignore */ }
    }
  }, [router]);

  useEffect(() => {
    // Check Vercel connection status from URL param
    if (searchParams.get('connected') === 'true') {
      setIsConnected(true);
    }
  }, [searchParams]);

  const toggleEditMode = () => {
    const next = !isEditMode;
    setIsEditMode(next);
    // Signal iframe to toggle edit mode
    iframeRef?.contentWindow?.postMessage({ type: 'WBE_TOGGLE_EDIT' }, '*');
  };

  const getSerializedHtml = useCallback((): string | null => {
    return iframeRef?.contentDocument?.documentElement.outerHTML ?? currentHtml;
  }, [iframeRef, currentHtml]);

  if (!html) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-slate-400 text-sm">Loading editor...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 overflow-hidden h-screen">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <h1 className="text-sm font-semibold text-slate-900">Website Builder</h1>
          {designSpec && (
            <span className="mt-1 inline-block text-xs text-slate-400 bg-slate-100 rounded px-2 py-0.5">
              {designSpec.mode}
            </span>
          )}
        </div>

        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
          {/* Edit Mode Toggle */}
          <button
            onClick={toggleEditMode}
            className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
              isEditMode
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            {isEditMode ? 'Exit Edit Mode' : 'Edit Content'}
          </button>

          {/* Inline Edit Overlay (task-014) */}
          <InlineEditOverlay
            iframeRef={iframeRef}
            isEditMode={isEditMode}
            onHtmlChange={setCurrentHtml}
          />

          {/* Viewport Toggle */}
          <div>
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2 block">Viewport</label>
            <div className="flex rounded-lg overflow-hidden border border-slate-200">
              {(['desktop', 'mobile'] as Viewport[]).map(v => (
                <button
                  key={v}
                  onClick={() => setViewport(v)}
                  className={`flex-1 py-2 text-sm font-medium transition-colors ${
                    viewport === v ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {v === 'desktop' ? 'Desktop' : 'Mobile'}
                </button>
              ))}
            </div>
          </div>

          {/* Deploy section (task-015) */}
          <DeploySection isConnected={isConnected} getHtml={getSerializedHtml} />
        </div>

        <div className="p-4 border-t border-slate-200">
          <button
            onClick={() => router.push('/')}
            className="w-full text-xs text-slate-400 hover:text-slate-600 transition-colors"
          >
            ← Start over
          </button>
        </div>
      </aside>

      {/* Preview Area */}
      <div className="flex-1 bg-slate-100 flex flex-col items-center justify-start p-6 overflow-auto">
        <div
          className="bg-white shadow-xl rounded-lg overflow-hidden transition-all duration-300"
          style={{ width: viewport === 'mobile' ? '390px' : '100%', minHeight: '600px' }}
        >
          <PreviewIframe
            html={html}
            onIframeReady={setIframeRef}
          />
        </div>
      </div>
    </div>
  );
}
