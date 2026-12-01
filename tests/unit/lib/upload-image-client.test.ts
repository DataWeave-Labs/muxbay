import { describe, expect, it } from 'vitest';
import {
  MAX_BYTES,
  isImageFile,
  prepareImageForUpload,
  resolveImageMime,
} from '@/lib/upload-image-client';

describe('resolveImageMime & isImageFile', () => {
  it('recognizes standard supported image MIMEs', () => {
    for (const mime of ['image/png', 'image/jpeg', 'image/gif', 'image/webp']) {
      expect(resolveImageMime({ type: mime, name: 'photo' })).toBe(mime);
      expect(isImageFile({ type: mime, name: 'photo' })).toBe(true);
    }
  });

  it('recognizes iOS HEIC/HEIF/AVIF/BMP and alias MIMEs', () => {
    expect(resolveImageMime({ type: 'image/heic', name: 'IMG_0001.HEIC' })).toBe('image/heic');
    expect(resolveImageMime({ type: 'image/heif', name: 'IMG_0002.heif' })).toBe('image/heif');
    expect(resolveImageMime({ type: 'image/jpg', name: 'pic.jpg' })).toBe('image/jpeg');
    expect(resolveImageMime({ type: 'image/avif; charset=binary', name: 'pic.avif' })).toBe('image/avif');
    expect(isImageFile({ type: 'image/heic', name: 'IMG_0001.HEIC' })).toBe(true);
  });

  it('infers image MIME from filename when type is empty or application/octet-stream', () => {
    expect(resolveImageMime({ type: '', name: 'IMG_1234.JPG' })).toBe('image/jpeg');
    expect(resolveImageMime({ type: '', name: 'IMG_1234.heic' })).toBe('image/heic');
    expect(resolveImageMime({ type: 'application/octet-stream', name: 'capture.png' })).toBe('image/png');
    expect(isImageFile({ type: '', name: 'IMG_1234.HEIC' })).toBe(true);
  });

  it('rejects non-image files', () => {
    expect(resolveImageMime({ type: 'application/pdf', name: 'doc.pdf' })).toBeNull();
    expect(resolveImageMime({ type: '', name: 'notes.txt' })).toBeNull();
    expect(isImageFile({ type: 'application/json', name: 'data.json' })).toBe(false);
  });
});

describe('prepareImageForUpload (node environment)', () => {
  it('preserves valid PNG and GIF files under MAX_BYTES', async () => {
    const png = new File([new Uint8Array([137, 80, 78, 71])], 'screen.png', { type: 'image/png' });
    const preparedPng = await prepareImageForUpload(png);
    expect(preparedPng.type).toBe('image/png');
    expect(preparedPng.size).toBe(4);

    const gif = new File([new Uint8Array([71, 73, 70, 56])], 'anim.gif', { type: 'image/gif' });
    const preparedGif = await prepareImageForUpload(gif);
    expect(preparedGif.type).toBe('image/gif');
    expect(preparedGif.size).toBe(4);
  });

  it('normalizes empty MIME type on a JPEG file from its extension', async () => {
    const file = new File([new Uint8Array([255, 216, 255])], 'IMG_0100.jpeg', { type: '' });
    const prepared = await prepareImageForUpload(file);
    expect(prepared.type).toBe('image/jpeg');
    expect(prepared.name).toBe('IMG_0100.jpeg');
  });

  it('rejects unsupported types and oversized images without a DOM', async () => {
    const txt = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    await expect(prepareImageForUpload(txt)).rejects.toThrow(/Unsupported image type/);

    const huge = new File([new Uint8Array(MAX_BYTES + 1)], 'huge.png', { type: 'image/png' });
    await expect(prepareImageForUpload(huge)).rejects.toThrow(/exceeds/);
  });
});
