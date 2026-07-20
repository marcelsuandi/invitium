import { z } from 'zod';

/**
 * Validasi di batas masuk.
 *
 * Dalam JavaScript tidak ada compiler yang menjamin bentuk data. Zod mengambil
 * peran itu tepat di titik masuk: setelah baris ini, lapisan Application boleh
 * mengasumsikan bentuk datanya benar. Tanpanya, setiap use case harus memeriksa
 * ulang tipe masukan — pemeriksaan defensif yang menyebar ke mana-mana.
 */
export const requestOtpSchema = z.object({
  identifier: z.string({ required_error: 'Nomor telepon atau email wajib diisi.' }).min(3).max(160),
});

export const verifyOtpSchema = z.object({
  identifier: z.string().min(3).max(160),
  code: z.string().regex(/^\d{6}$/, 'Kode terdiri dari 6 angka.'),
  displayName: z.string().min(1).max(120).optional(),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(20, 'Token penyegar tidak dikenali.'),
});

export const logoutSchema = z.object({
  refreshToken: z.string().min(20).optional(),
  allDevices: z.boolean().optional().default(false),
});
