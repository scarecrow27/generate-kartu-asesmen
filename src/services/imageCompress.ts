import { ASSET_RULES, type AssetKind } from '../domain/constants';

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar untuk kompresi.'));
    img.src = src;
  });
}

function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

function detectAlpha(ctx: CanvasRenderingContext2D, width: number, height: number): boolean {
  try {
    const data = ctx.getImageData(0, 0, width, height).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 250) return true;
    }
  } catch {
    return false;
  }
  return false;
}

export async function compressAssetImage(
  file: Blob,
  kind: AssetKind,
  options?: { centerCrop?: boolean }
): Promise<string> {
  const rule = ASSET_RULES[kind];
  const rawUrl = await fileToDataUrl(file);
  const img = await loadImageElement(rawUrl);

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (options?.centerCrop) {
    const currentRatio = sw / sh;
    if (currentRatio > rule.targetRatio) {
      const targetSw = Math.round(sh * rule.targetRatio);
      sx = Math.round((sw - targetSw) / 2);
      sw = targetSw;
    } else if (currentRatio < rule.targetRatio) {
      const targetSh = Math.round(sw / rule.targetRatio);
      sy = Math.round((sh - targetSh) / 2);
      sh = targetSh;
    }
  }

  const scale = Math.min(1, rule.storeMaxWidth / sw, rule.storeMaxHeight / sh);
  const targetW = Math.max(1, Math.round(sw * scale));
  const targetH = Math.max(1, Math.round(sh * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawUrl;

  if (!rule.preserveTransparency) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

  if (kind === 'photo') {
    return canvas.toDataURL('image/jpeg', 0.8);
  }

  if (kind === 'signature' || kind === 'stamp') {
    return canvas.toDataURL('image/png');
  }

  // Logos: PNG if transparent, otherwise WebP/JPEG q=0.85
  const hasAlpha = detectAlpha(ctx, targetW, targetH);
  if (hasAlpha) {
    return canvas.toDataURL('image/png');
  }
  return canvas.toDataURL('image/jpeg', 0.85);
}

export async function centerCropDataUrl(dataUrl: string, kind: AssetKind): Promise<string> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return compressAssetImage(blob, kind, { centerCrop: true });
}
