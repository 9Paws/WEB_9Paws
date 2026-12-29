const PNG_CACHE = new Map<string, string>();
const IN_FLIGHT = new Map<string, Promise<string>>();
const MAX_CACHE_ENTRIES = 30;

function setCachedPng(key: string, dataUrl: string): void {
  if (PNG_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = PNG_CACHE.keys().next().value;
    if (oldestKey !== undefined) {
      PNG_CACHE.delete(oldestKey);
    }
  }
  PNG_CACHE.set(key, dataUrl);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image blob as data URL'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load SVG image for rasterization'));
    img.src = src;
  });
}

export async function renderVietQrPngDataUrl(
  imageUrl: string,
  scale = 2
): Promise<string> {
  const cached = PNG_CACHE.get(imageUrl);
  if (cached) return cached;

  const existing = IN_FLIGHT.get(imageUrl);
  if (existing) return existing;

  const promise = (async () => {
    const res = await fetch(imageUrl, {
      mode: 'cors',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      throw new Error(`VietQR image HTTP ${res.status}`);
    }

    const blob = await res.blob();
    if (blob.type === 'image/png') {
      const pngDataUrl = await blobToDataUrl(blob);
      setCachedPng(imageUrl, pngDataUrl);
      return pngDataUrl;
    }

    const svgText = await blob.text();
    const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const objectUrl = URL.createObjectURL(svgBlob);

    try {
      const img = await loadImage(objectUrl);
      const width = (img.naturalWidth || 540) * scale;
      const height = (img.naturalHeight || 640) * scale;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas 2D context unavailable');
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      const pngDataUrl = canvas.toDataURL('image/png');
      setCachedPng(imageUrl, pngDataUrl);
      return pngDataUrl;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  })();

  IN_FLIGHT.set(imageUrl, promise);
  try {
    return await promise;
  } finally {
    IN_FLIGHT.delete(imageUrl);
  }
}
