export type UploadImageKind = 'store_logo' | 'menu_photo';

export interface ImageConstraintSpec {
  readonly kind: UploadImageKind;
  readonly folder: string;
  readonly targetSizePx: number;
  readonly maxRawBytes: number;
  readonly maxUploadBytes: number;
  readonly compressQuality: number;
  readonly aspect: readonly [number, number];
  readonly labelHint: string;
}

export const ALLOWED_IMAGE_EXTENSIONS: ReadonlyArray<string> = [
  'jpg',
  'jpeg',
  'png',
  'webp',
];

export const IMAGE_CONSTRAINTS: Record<UploadImageKind, ImageConstraintSpec> = {
  store_logo: {
    kind: 'store_logo',
    folder: 'logos',
    targetSizePx: 400,
    maxRawBytes: 2 * 1024 * 1024, // 2 MB batas file mentah sebelum kompresi
    maxUploadBytes: 300 * 1024,   // 300 KB batas hasil kompresi ke Supabase Storage
    compressQuality: 0.78,
    aspect: [1, 1],
    labelHint: 'Rasio 1:1 • Otomatis 400x400 px • Maks. 300 KB (JPG/PNG/WEBP)',
  },
  menu_photo: {
    kind: 'menu_photo',
    folder: 'menu',
    targetSizePx: 600,
    maxRawBytes: 3 * 1024 * 1024, // 3 MB batas file mentah sebelum kompresi
    maxUploadBytes: 500 * 1024,   // 500 KB batas hasil kompresi ke Supabase Storage
    compressQuality: 0.74,
    aspect: [1, 1],
    labelHint: 'Rasio 1:1 • Otomatis 600x600 px • Maks. 500 KB (JPG/PNG/WEBP)',
  },
} as const;
