import { describe, it, expect, vi } from 'vitest';

// Mock Anthropic SDK
vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn().mockImplementation(() => ({
    messages: {
      create: vi.fn().mockResolvedValue({
        content: [{ type: 'text', text: '<!DOCTYPE html><html><head><title>Test</title></head><body></body></html>' }]
      })
    }
  }))
}));

import { generateWebsite } from './prompts';
import type { InputBundle, DesignSpec } from './types';

const mockBundle: InputBundle = {
  signals: [],
  styleMode: 'standard',
  conflictLog: [],
  rawInputs: { businessType: 'restaurant', businessName: "Joe's Bistro" },
  resolvedBrand: {},
  businessContext: { type: 'restaurant', name: "Joe's Bistro" },
  i18n: { locale: 'en-US', language: 'en', direction: 'ltr', ogLocale: 'en_US' },
};

const mockSpec: DesignSpec = {
  mode: 'standard',
  slots: { hero: 'text-mask', body: 'sticky-cards', ambient: 'mesh-gradient', micro: ['magnetic-buttons', 'spotlight-border', 'odometer-stats'] },
  cssRoot: ':root { --color-bg: #ffffff; }',
  fontPairing: { heading: 'Inter', body: 'Inter', googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Inter' },
  inputBundle: mockBundle,
};

describe('generateWebsite()', () => {
  it('returns HTML string starting with <!DOCTYPE html>', async () => {
    const html = await generateWebsite(mockBundle, mockSpec);
    expect(html).toMatch(/^<!DOCTYPE html>/i);
  });

  it('calls Anthropic SDK with claude-sonnet-4-6 model', async () => {
    const Anthropic = (await import('@anthropic-ai/sdk')).default as unknown as ReturnType<typeof vi.fn>;
    const instance = Anthropic.mock.results[0].value;
    await generateWebsite(mockBundle, mockSpec);
    expect(instance.messages.create).toHaveBeenCalledWith(
      expect.objectContaining({ model: 'claude-sonnet-4-6' })
    );
  });
});
