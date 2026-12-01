import { ASSET_RULES, type AssetKind } from '../domain/constants';

export interface ImageValidationResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  width?: number;
  height?: number;
  aspectMismatch?: boolean;
}

function formatSizeIndonesian(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
  }
  return `${Math.round(bytes / 1024)} KB`;
}

export async function readImageDimensions(
  file: Blob
): Promise<{ width: number; height: number }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      const result = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      return result;
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(url);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('File bukan gambar yang valid atau rusak.'));
    };
    img.src = url;
  });
}

export async function validateImageFile(
  file: File,
  kind: AssetKind
): Promise<ImageValidationResult> {
  const rule = ASSET_RULES[kind];
  const errors: string[] = [];
  const warnings: string[] = [];

  const ext = '.' + (file.name.split('.').pop()?.toLowerCase() ?? '');
  const validExt = rule.acceptedExtensions.includes(ext);
  const validMime = file.type === '' || rule.acceptedMimeTypes.includes(file.type.toLowerCase());

  if (!validExt || !validMime) {
    errors.push(
      `Format file "${ext || file.type}" tidak didukung. Gunakan: ${rule.acceptedExtensions
        .join(', ')
        .toUpperCase()}.`
    );
    return { ok: false, errors, warnings };
  }

  if (file.size > rule.maxSizeBytes) {
    errors.push(
      `Ukuran file ${formatSizeIndonesian(file.size)} melebihi batas ${rule.maxSizeLabel}. Kompres gambar atau pilih file lain.`
    );
    return { ok: false, errors, warnings };
  }

  let dims: { width: number; height: number };
  try {
    dims = await readImageDimensions(file);
  } catch {
    errors.push('File bukan gambar yang valid atau tidak dapat dibaca.');
    return { ok: false, errors, warnings };
  }

  if (dims.width < rule.minWidth || dims.height < rule.minHeight) {
    errors.push(
      `Dimensi gambar ${dims.width} × ${dims.height} px terlalu kecil (minimal ${rule.minWidth} × ${rule.minHeight} px agar tajam saat dicetak).`
    );
    return { ok: false, errors, warnings, width: dims.width, height: dims.height };
  }

  if (dims.width < rule.recommendedWidth || dims.height < rule.recommendedHeight) {
    warnings.push(
      `Dimensi ${dims.width} × ${dims.height} px di bawah rekomendasi (${rule.recommendedWidth} × ${rule.recommendedHeight} px), hasil cetak mungkin sedikit kurang tajam.`
    );
  }

  const ratio = dims.width / dims.height;
  const deviation = Math.abs(ratio - rule.targetRatio) / rule.targetRatio;
  let aspectMismatch = false;
  if (deviation > 0.1) {
    aspectMismatch = true;
    warnings.push(
      `Rasio gambar (${dims.width} × ${dims.height} px) menyimpang lebih dari 10% dari rasio target. Anda dapat menggunakan "Crop otomatis (tengah)" atau lanjut apa adanya.`
    );
  }

  return {
    ok: true,
    errors,
    warnings,
    width: dims.width,
    height: dims.height,
    aspectMismatch,
  };
}
