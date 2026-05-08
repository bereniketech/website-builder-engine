import type { DesignSpec } from '@/engine/types';
import { getGsapScriptTags, buildGsapInitCode } from '@/engine/slots';

// ─── Inline Edit Script ───────────────────────────────────────────────────────

const INLINE_EDIT_SCRIPT = `
<script id="wbe-edit">
(function() {
  var editMode = false;
  var activeEl = null;

  window.addEventListener('message', function(e) {
    if (!e.data || e.data.type !== 'WBE_TOGGLE_EDIT') return;
    editMode = !editMode;
    document.body.classList.toggle('wbe-edit-mode', editMode);
    if (!editMode && activeEl) {
      activeEl.contentEditable = 'false';
      activeEl = null;
    }
  });

  // Text editing
  document.addEventListener('click', function(e) {
    if (!editMode) return;
    var el = e.target.closest ? e.target.closest('[data-wbe-text]') : null;
    if (!el) return;
    e.preventDefault();
    if (activeEl && activeEl !== el) activeEl.contentEditable = 'false';
    el.contentEditable = 'true';
    el.focus();
    activeEl = el;
    window.parent.postMessage({ type: 'WBE_TEXT_SELECTED', tag: el.tagName }, '*');
  });

  // Color editing — updates CSS :root vars
  document.addEventListener('click', function(e) {
    if (!editMode) return;
    var el = e.target.closest ? e.target.closest('[data-wbe-color]') : null;
    if (!el) return;
    e.preventDefault();
    var varName = el.getAttribute('data-wbe-color');
    var currentVal = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    var picker = document.createElement('input');
    picker.type = 'color';
    picker.value = currentVal || '#000000';
    picker.style.position = 'fixed';
    picker.style.opacity = '0';
    picker.style.pointerEvents = 'none';
    document.body.appendChild(picker);
    picker.addEventListener('input', function() {
      document.documentElement.style.setProperty(varName, picker.value);
      window.parent.postMessage({ type: 'WBE_COLOR_CHANGED', var: varName, value: picker.value }, '*');
    });
    picker.click();
    setTimeout(function() { picker.remove(); }, 100);
  });

  // Image editing — notify parent to open upload dialog
  document.addEventListener('click', function(e) {
    if (!editMode) return;
    var el = e.target.closest ? e.target.closest('[data-wbe-image]') : null;
    if (!el) return;
    e.preventDefault();
    window.parent.postMessage({ type: 'WBE_IMAGE_CLICK', currentSrc: el.src || el.style.backgroundImage }, '*');
  });

  window.addEventListener('message', function(e) {
    if (!e.data || e.data.type !== 'WBE_IMAGE_REPLACE') return;
    var el = document.querySelector('[data-wbe-image-pending]');
    if (el) {
      el.src = e.data.url;
      el.removeAttribute('data-wbe-image-pending');
    }
  });
})();
</script>
<style id="wbe-edit-styles">
body.wbe-edit-mode [data-wbe-text]:hover,
body.wbe-edit-mode [data-wbe-color]:hover,
body.wbe-edit-mode [data-wbe-image]:hover {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
  cursor: pointer;
}
body.wbe-edit-mode [contenteditable="true"] {
  outline: 2px solid #10b981;
  outline-offset: 2px;
}
</style>`;

// ─── Required Element Checks ──────────────────────────────────────────────────

const WHATSAPP_FALLBACK = `
<a href="https://wa.me/1234567890" class="whatsapp-btn" data-wbe-text aria-label="Chat on WhatsApp" style="position:fixed;bottom:24px;right:24px;background:#25d366;color:white;border-radius:50%;width:56px;height:56px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.2);z-index:9999;text-decoration:none;">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
</a>`;

// ─── Assembler ────────────────────────────────────────────────────────────────

/**
 * Post-process raw Claude-generated HTML:
 * 1. Inject GSAP script tags before </body>
 * 2. Inject inline edit script before </body>
 * 3. Ensure WhatsApp button exists (inject if missing)
 * 4. Ensure JSON-LD exists in <head> (warn if missing)
 * 5. Return finalized HTML
 */
export function assemble(rawHtml: string, spec: DesignSpec): string {
  let html = rawHtml;

  // 1. Inject GSAP scripts if needed
  const gsapTags = getGsapScriptTags(spec.slots);
  const gsapInitCode = buildGsapInitCode(spec.slots, spec.mode);

  if (gsapTags.length > 0) {
    const gsapBlock = [
      ...gsapTags,
      `<script>`,
      `document.addEventListener('DOMContentLoaded', function() {`,
      gsapInitCode,
      `});`,
      `</script>`,
    ].join('\n');

    html = html.replace('</body>', `${gsapBlock}\n</body>`);
  }

  // 2. Inject inline edit script before </body>
  if (!html.includes('id="wbe-edit"')) {
    html = html.replace('</body>', `${INLINE_EDIT_SCRIPT}\n</body>`);
  }

  // 3. Ensure WhatsApp button exists
  if (!html.includes('whatsapp-btn') && !html.includes('wa.me')) {
    html = html.replace('</body>', `${WHATSAPP_FALLBACK}\n</body>`);
  }

  // 4. Warn if JSON-LD missing (non-blocking)
  if (!html.includes('"@type": "LocalBusiness"') && !html.includes('"@type":"LocalBusiness"')) {
    console.warn('[assemble] JSON-LD LocalBusiness schema missing from generated HTML');
  }

  // 5. Ensure proper DOCTYPE
  if (!html.toLowerCase().startsWith('<!doctype html>')) {
    html = '<!DOCTYPE html>\n' + html;
  }

  return html;
}

/**
 * Extract just the outerHTML from the generated HTML (for deploy serialization).
 */
export function serializeForDeploy(html: string): string {
  return html; // The generated HTML is already the full document
}
