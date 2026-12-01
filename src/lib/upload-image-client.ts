const SUPPORTED_MIMES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp']);
const CONVERTIBLE_MIMES = new Set(['image/heic', 'image/heif', 'image/avif', 'image/bmp']);
const MAX_BYTES = 10 * 1024 * 1024;
const ROTATABLE_MIMES = new Set(['image/jpeg', 'image/webp']);
const MAX_CONVERSION_EDGE = 4096;
const DOWNSCALE_EDGES = [2560, 2048, 1600, 1280];
const JPEG_QUALITIES = [0.85, 0.78, 0.72];

const MIME_ALIASES: Record<string, string> = {
  'image/jpg': 'image/jpeg',
  'image/pjpeg': 'image/jpeg',
  'image/x-png': 'image/png',
};

const EXT_TO_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
  '.heif': 'image/heif',
  '.avif': 'image/avif',
  '.bmp': 'image/bmp',
};

interface IUploadOptions {
  wsId?: string;
  tabId?: string;
}

interface IUploadResult {
  path: string;
  filename: string;
  file?: File;
}

const getExtension = (name?: string): string => {
  if (!name) return '';
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx).toLowerCase() : '';
};

const replaceExtensionWithJpg = (name: string): string => {
  if (!name) return 'photo.jpg';
  const idx = name.lastIndexOf('.');
  if (idx <= 0) return `${name}.jpg`;
  return `${name.slice(0, idx)}.jpg`;
};

const resolveImageMime = (file: { type?: string; name?: string }): string | null => {
  const rawType = (file.type ?? '').split(';')[0].trim().toLowerCase();
  const normalizedType = MIME_ALIASES[rawType] ?? rawType;
  if (SUPPORTED_MIMES.has(normalizedType) || CONVERTIBLE_MIMES.has(normalizedType)) {
    return normalizedType;
  }
  if (!normalizedType || normalizedType === 'application/octet-stream') {
    const inferred = EXT_TO_MIME[getExtension(file.name)];
    if (inferred) return inferred;
  }
  return null;
};

const isImageFile = (file: File | { type?: string; name?: string }): boolean =>
  resolveImageMime(file) !== null;

interface IDecodedSource {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

const decodeWithImageElement = (file: File): Promise<IDecodedSource> =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    const revoke = () => URL.revokeObjectURL(objectUrl);

    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: revoke,
      });
    };
    img.onerror = () => {
      revoke();
      reject(new Error(`Unable to decode image (${file.type || file.name || 'unknown'})`));
    };
    img.src = objectUrl;
  });

const decodeImageSource = async (file: File): Promise<IDecodedSource> => {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close?.(),
      };
    } catch {
      // Fallback to <img> decoding (needed for HEIC/HEIF on some iOS Safari versions)
    }
  }
  return decodeWithImageElement(file);
};

const renderToBlob = async (
  source: CanvasImageSource,
  width: number,
  height: number,
  targetMime: string,
  quality?: number,
): Promise<Blob | null> => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, targetMime, quality),
  );
};

const fitWithinEdge = (width: number, height: number, maxEdge: number): { width: number; height: number } => {
  const longest = Math.max(width, height);
  if (longest <= maxEdge || longest === 0) return { width, height };
  const scale = maxEdge / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
};

const normalizeFileType = (file: File, mime: string): File => {
  if (file.type === mime) return file;
  return new File([file], file.name || 'image', { type: mime, lastModified: file.lastModified });
};

const prepareImageForUpload = async (file: File): Promise<File> => {
  const mime = resolveImageMime(file);
  if (!mime) {
    throw new Error(`Unsupported image type: ${file.type || file.name || 'unknown'}`);
  }

  if (mime === 'image/gif' && file.size <= MAX_BYTES) {
    return normalizeFileType(file, mime);
  }

  if (SUPPORTED_MIMES.has(mime) && file.size <= MAX_BYTES && !ROTATABLE_MIMES.has(mime)) {
    return normalizeFileType(file, mime);
  }

  if (typeof window === 'undefined') {
    if (SUPPORTED_MIMES.has(mime) && file.size <= MAX_BYTES) {
      return normalizeFileType(file, mime);
    }
    throw new Error(`Image exceeds ${MAX_BYTES} bytes`);
  }

  const normalizedOriginal = SUPPORTED_MIMES.has(mime) ? normalizeFileType(file, mime) : file;

  let decoded: IDecodedSource;
  try {
    decoded = await decodeImageSource(normalizedOriginal);
  } catch (err) {
    if (SUPPORTED_MIMES.has(mime) && normalizedOriginal.size <= MAX_BYTES) {
      return normalizedOriginal;
    }
    throw err instanceof Error ? err : new Error(`Unsupported image type: ${file.type || file.name}`);
  }

  try {
    const initialTargetMime = SUPPORTED_MIMES.has(mime) && mime !== 'image/gif' ? mime : 'image/jpeg';

    if (normalizedOriginal.size <= MAX_BYTES) {
      const fitted = fitWithinEdge(decoded.width, decoded.height, MAX_CONVERSION_EDGE);
      const blob = await renderToBlob(decoded.source, fitted.width, fitted.height, initialTargetMime, 0.92);
      if (blob && blob.size <= MAX_BYTES && SUPPORTED_MIMES.has(blob.type || initialTargetMime)) {
        const finalMime = blob.type && SUPPORTED_MIMES.has(blob.type) ? blob.type : initialTargetMime;
        const nextName = finalMime === 'image/jpeg' && !SUPPORTED_MIMES.has(mime)
          ? replaceExtensionWithJpg(file.name)
          : (file.name || 'image.jpg');
        return new File([blob], nextName, { type: finalMime, lastModified: file.lastModified });
      }
      if (SUPPORTED_MIMES.has(mime)) {
        return normalizedOriginal;
      }
    }

    for (const edge of DOWNSCALE_EDGES) {
      const fitted = fitWithinEdge(decoded.width, decoded.height, edge);
      for (const quality of JPEG_QUALITIES) {
        const blob = await renderToBlob(decoded.source, fitted.width, fitted.height, 'image/jpeg', quality);
        if (blob && blob.size <= MAX_BYTES) {
          return new File([blob], replaceExtensionWithJpg(file.name), {
            type: 'image/jpeg',
            lastModified: file.lastModified,
          });
        }
      }
    }

    if (SUPPORTED_MIMES.has(mime) && normalizedOriginal.size <= MAX_BYTES) {
      return normalizedOriginal;
    }
    throw new Error(`Image exceeds ${MAX_BYTES} bytes`);
  } finally {
    decoded.cleanup();
  }
};

const uploadImage = async (file: File, options: IUploadOptions = {}): Promise<IUploadResult> => {
  const payload = await prepareImageForUpload(file);
  if (!SUPPORTED_MIMES.has(payload.type)) {
    throw new Error(`Unsupported image type: ${payload.type || file.type || file.name}`);
  }
  if (payload.size > MAX_BYTES) {
    throw new Error(`Image exceeds ${MAX_BYTES} bytes`);
  }

  const headers: Record<string, string> = {
    'Content-Type': payload.type,
    'X-Pmux-Filename': encodeURIComponent(payload.name || 'image'),
  };
  if (options.wsId) headers['X-Pmux-Ws-Id'] = options.wsId;
  if (options.tabId) headers['X-Pmux-Tab-Id'] = options.tabId;

  const res = await fetch('/api/upload-image', {
    method: 'POST',
    headers,
    body: payload,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error ?? `Upload failed (${res.status})`);
  }

  const json = (await res.json()) as { path: string; filename: string };
  return { ...json, file: payload };
};

export {
  uploadImage,
  prepareImageForUpload,
  resolveImageMime,
  isImageFile,
  SUPPORTED_MIMES,
  CONVERTIBLE_MIMES,
  MAX_BYTES,
};
export type { IUploadOptions, IUploadResult };
