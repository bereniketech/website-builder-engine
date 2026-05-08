'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import FontPicker from './FontPicker';

interface Props {
  iframeRef: HTMLIFrameElement | null;
  isEditMode: boolean;
  onHtmlChange: (newHtml: string) => void;
}

export default function InlineEditOverlay({ iframeRef, isEditMode, onHtmlChange }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Listen for image click events from the iframe
  useEffect(() => {
    if (!isEditMode) return;

    const handleImageClick = async (_e: Event) => {
      // Trigger file input
      fileInputRef.current?.click();
      // Store reference to which image was clicked (via iframe postMessage)
    };

    window.addEventListener('wbe:image-click', handleImageClick);
    return () => window.removeEventListener('wbe:image-click', handleImageClick);
  }, [isEditMode]);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !iframeRef) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!response.ok) {
        const data = await response.json() as { error?: string };
        throw new Error(data.error ?? 'Upload failed');
      }

      const { url } = await response.json() as { url: string };

      // Send new URL to iframe
      iframeRef.contentWindow?.postMessage({ type: 'WBE_IMAGE_REPLACE', url }, '*');

      // Save updated HTML to localStorage
      setTimeout(() => {
        if (iframeRef.contentDocument) {
          const updated = iframeRef.contentDocument.documentElement.outerHTML;
          localStorage.setItem('wbe_html', updated);
          onHtmlChange(updated);
        }
      }, 100);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [iframeRef, onHtmlChange]);

  const handleFontChange = useCallback((fontFamily: string, googleFontsUrl: string) => {
    if (!iframeRef?.contentDocument) return;
    const doc = iframeRef.contentDocument;

    // Update Google Fonts link
    let fontLink = doc.querySelector('link[data-wbe-fonts]') as HTMLLinkElement;
    if (!fontLink) {
      fontLink = doc.createElement('link');
      fontLink.rel = 'stylesheet';
      fontLink.setAttribute('data-wbe-fonts', 'true');
      doc.head.appendChild(fontLink);
    }
    fontLink.href = googleFontsUrl;

    // Update CSS root variables
    doc.documentElement.style.setProperty('--font-heading', `'${fontFamily}', sans-serif`);
    doc.documentElement.style.setProperty('--font-body', `'${fontFamily}', sans-serif`);

    // Save to localStorage
    setTimeout(() => {
      if (iframeRef.contentDocument) {
        const updated = iframeRef.contentDocument.documentElement.outerHTML;
        localStorage.setItem('wbe_html', updated);
        onHtmlChange(updated);
      }
    }, 200);
  }, [iframeRef, onHtmlChange]);

  if (!isEditMode) return null;

  return (
    <div className="space-y-4">
      {/* Image Upload */}
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Images</p>
        <p className="text-xs text-slate-400 mb-2">Click any image in the preview to replace it</p>
        {isUploading && (
          <div className="flex items-center gap-2 text-xs text-blue-600">
            <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
            Uploading...
          </div>
        )}
        {uploadError && <p className="text-xs text-red-500">{uploadError}</p>}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Font Picker */}
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Font</p>
        <FontPicker onFontChange={handleFontChange} />
      </div>

      {/* Edit mode tip */}
      <div className="rounded-lg bg-blue-50 border border-blue-100 p-3">
        <p className="text-xs text-blue-700 font-medium mb-1">Editing Tips</p>
        <ul className="text-xs text-blue-600 space-y-1">
          <li>Click any text to edit it</li>
          <li>Click color swatches to change colors</li>
          <li>Click images to replace them</li>
        </ul>
      </div>
    </div>
  );
}
