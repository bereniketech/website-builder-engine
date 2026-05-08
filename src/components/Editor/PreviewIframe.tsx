'use client';

import { useEffect, useRef, useCallback } from 'react';

interface Props {
  html: string;
  onIframeReady: (iframe: HTMLIFrameElement) => void;
}

export default function PreviewIframe({ html, onIframeReady }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const writeHtml = useCallback((iframe: HTMLIFrameElement, content: string) => {
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(content);
    doc.close();
  }, []);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !html) return;

    writeHtml(iframe, html);
    onIframeReady(iframe);
  }, [html, writeHtml, onIframeReady]);

  // Listen for messages from the iframe (color changes, image clicks, etc.)
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (!e.data?.type) return;

      switch (e.data.type) {
        case 'WBE_COLOR_CHANGED':
          // Color was changed in iframe — update localStorage
          if (iframeRef.current?.contentDocument) {
            localStorage.setItem('wbe_html', iframeRef.current.contentDocument.documentElement.outerHTML);
          }
          break;
        case 'WBE_IMAGE_CLICK':
          // Trigger file input for image replacement (handled by InlineEditOverlay — task-014)
          window.dispatchEvent(new CustomEvent('wbe:image-click', { detail: e.data }));
          break;
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <iframe
      ref={iframeRef}
      title="Website Preview"
      className="w-full border-0"
      style={{ minHeight: '100vh', display: 'block' }}
      // Sandboxed but allow scripts for GSAP/edit layer
      sandbox="allow-scripts allow-same-origin allow-forms"
    />
  );
}
