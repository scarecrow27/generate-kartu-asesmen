import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { validateImageFile } from '../../src/services/imageValidation';

describe('Image Asset Validation', () => {
  const originalCreateImageBitmap = globalThis.createImageBitmap;

  beforeEach(() => {
    globalThis.createImageBitmap = vi.fn().mockResolvedValue({
      width: 300,
      height: 300,
      close: vi.fn(),
    });
  });

  afterEach(() => {
    globalThis.createImageBitmap = originalCreateImageBitmap;
    vi.restoreAllMocks();
  });

  it('rejects unsupported file extensions', async () => {
    const file = new File(['abc'], 'logo.gif', { type: 'image/gif' });
    const res = await validateImageFile(file, 'leftLogo');
    expect(res.ok).toBe(false);
    expect(res.errors[0]).toMatch(/tidak didukung/i);
  });

  it('rejects oversized logo files (> 2 MB) with Indonesian message', async () => {
    const bigBuffer = new Uint8Array(2.4 * 1024 * 1024);
    const file = new File([bigBuffer], 'logo.png', { type: 'image/png' });
    const res = await validateImageFile(file, 'leftLogo');
    expect(res.ok).toBe(false);
    expect(res.errors[0]).toMatch(/melebihi batas 2 MB/i);
  });

  it('rejects images smaller than minimum dimensions', async () => {
    globalThis.createImageBitmap = vi.fn().mockResolvedValue({
      width: 100,
      height: 100,
      close: vi.fn(),
    });
    const file = new File(['abc'], 'logo.png', { type: 'image/png' });
    const res = await validateImageFile(file, 'leftLogo');
    expect(res.ok).toBe(false);
    expect(res.errors[0]).toMatch(/terlalu kecil/i);
  });

  it('warns on aspect ratio mismatch > 10% while keeping ok=true', async () => {
    globalThis.createImageBitmap = vi.fn().mockResolvedValue({
      width: 500,
      height: 300,
      close: vi.fn(),
    });
    const file = new File(['abc'], 'logo.png', { type: 'image/png' });
    const res = await validateImageFile(file, 'leftLogo');
    expect(res.ok).toBe(true);
    expect(res.aspectMismatch).toBe(true);
    expect(res.warnings.length).toBeGreaterThan(0);
  });
});
