import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import {
  ALLOWED_IMAGE_EXTENSIONS,
  IMAGE_CONSTRAINTS,
  UploadImageKind,
} from '@/constants/media';
import { supabase } from '@/services/supabase/client';

const STORAGE_BUCKET = 'menu-images';

export type ImagePickSource = 'library' | 'camera';

function extractExtension(uri: string): string {
  const cleanPath = uri.split('?')[0] ?? uri;
  return cleanPath.split('.').pop()?.toLowerCase() ?? 'jpg';
}

function formatSizeLimitMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
}

function formatSizeLimitKb(bytes: number): string {
  return `${Math.round(bytes / 1024)} KB`;
}

async function compressAndResize(
  uri: string,
  targetSizePx: number,
  quality: number
): Promise<ArrayBuffer> {
  const context = ImageManipulator.manipulate(uri);
  context.resize({ width: targetSizePx, height: targetSizePx });
  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({
    compress: quality,
    format: SaveFormat.JPEG,
  });

  const response = await fetch(saved.uri);
  return response.arrayBuffer();
}

export const StorageService = {
  async pickValidatedImage(
    kind: UploadImageKind,
    source: ImagePickSource
  ): Promise<string | null> {
    const spec = IMAGE_CONSTRAINTS[kind];

    if (source === 'camera') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (permission.status !== 'granted') {
        throw new Error(
          'Izin kamera diperlukan untuk mengambil foto secara langsung.'
        );
      }
    } else {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permission.status !== 'granted') {
        throw new Error(
          'Izin galeri diperlukan untuk memilih gambar dari perangkat.'
        );
      }
    }

    const pickerOptions: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [spec.aspect[0], spec.aspect[1]],
      quality: 0.85,
    };

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(pickerOptions)
        : await ImagePicker.launchImageLibraryAsync(pickerOptions);

    if (result.canceled || !result.assets[0]) {
      return null;
    }

    const asset = result.assets[0];
    const ext = extractExtension(asset.uri);
    const mimeOk =
      !asset.mimeType ||
      ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(
        asset.mimeType.toLowerCase()
      );
    const extOk = ALLOWED_IMAGE_EXTENSIONS.includes(ext);

    if (!mimeOk && !extOk) {
      throw new Error(
        'Format gambar tidak didukung. Gunakan file JPG, PNG, atau WEBP.'
      );
    }

    if (asset.fileSize && asset.fileSize > spec.maxRawBytes) {
      const actualMb = (asset.fileSize / (1024 * 1024)).toFixed(1);
      throw new Error(
        `Ukuran file asli (${actualMb} MB) melebihi batas maksimal ${formatSizeLimitMb(spec.maxRawBytes)}.`
      );
    }

    return asset.uri;
  },

  async uploadImage(
    uri: string | null | undefined,
    kind: UploadImageKind
  ): Promise<string | null> {
    if (!uri) {
      return null;
    }

    const trimmed = uri.trim();
    if (!trimmed) {
      return null;
    }

    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }

    const spec = IMAGE_CONSTRAINTS[kind];
    let arrayBuffer = await compressAndResize(
      trimmed,
      spec.targetSizePx,
      spec.compressQuality
    );

    // Jika hasil kompresi tahap pertama masih melebihi batas KB, kompres lebih rapat
    if (arrayBuffer.byteLength > spec.maxUploadBytes) {
      arrayBuffer = await compressAndResize(trimmed, spec.targetSizePx, 0.52);
    }

    if (arrayBuffer.byteLength > spec.maxUploadBytes) {
      throw new Error(
        `Ukuran gambar setelah kompresi masih di atas batas ${formatSizeLimitKb(spec.maxUploadBytes)}. Pilih gambar yang lebih sederhana.`
      );
    }

    const randomSuffix = Math.random().toString(36).slice(2, 8);
    const filePath = `${spec.folder}/${Date.now()}-${randomSuffix}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, arrayBuffer, {
        contentType: 'image/jpeg',
        upsert: false,
      });

    if (uploadError) {
      throw new Error(
        `Gagal mengunggah ke Supabase Storage: ${uploadError.message}`
      );
    }

    const { data } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);
    return data.publicUrl;
  },
};
