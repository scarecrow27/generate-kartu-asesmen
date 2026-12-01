import { useState } from 'react';
import type { AssetKind } from '../domain/constants';
import { centerCropDataUrl, compressAssetImage } from '../services/imageCompress';
import { validateImageFile } from '../services/imageValidation';

export interface ImageUploadState {
  loading: boolean;
  errors: string[];
  warnings: string[];
  aspectMismatch: boolean;
}

export function useImageUpload(
  kind: AssetKind,
  onUploaded: (dataUrl: string) => void
) {
  const [state, setState] = useState<ImageUploadState>({
    loading: false,
    errors: [],
    warnings: [],
    aspectMismatch: false,
  });

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setState({ loading: true, errors: [], warnings: [], aspectMismatch: false });
    const validation = await validateImageFile(file, kind);
    if (!validation.ok) {
      setState({
        loading: false,
        errors: validation.errors,
        warnings: validation.warnings,
        aspectMismatch: false,
      });
      return;
    }

    try {
      const compressed = await compressAssetImage(file, kind);
      onUploaded(compressed);
      setState({
        loading: false,
        errors: [],
        warnings: validation.warnings,
        aspectMismatch: Boolean(validation.aspectMismatch),
      });
    } catch {
      setState({
        loading: false,
        errors: ['Gagal mengompres gambar.'],
        warnings: [],
        aspectMismatch: false,
      });
    }
  };

  const applyCenterCrop = async (currentDataUrl: string | null) => {
    if (!currentDataUrl) return;
    setState((s) => ({ ...s, loading: true }));
    try {
      const cropped = await centerCropDataUrl(currentDataUrl, kind);
      onUploaded(cropped);
      setState({
        loading: false,
        errors: [],
        warnings: [],
        aspectMismatch: false,
      });
    } catch {
      setState((s) => ({
        ...s,
        loading: false,
        errors: ['Gagal melakukan crop otomatis.'],
      }));
    }
  };

  const clearMessages = () => {
    setState({ loading: false, errors: [], warnings: [], aspectMismatch: false });
  };

  return {
    ...state,
    handleFile,
    applyCenterCrop,
    clearMessages,
  };
}
