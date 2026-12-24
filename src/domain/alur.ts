import { z } from "zod";

const id = z.string().min(1).max(50);
const teks = z.string().trim().min(1).max(120);

const SkemaMulai = z.strictObject({
  id,
  jenis: z.literal("mulai"),
  teks,
  lanjut: id.optional(),
});
const SkemaLangkahBiasa = z.strictObject({
  id,
  jenis: z.literal("langkah"),
  teks,
  lanjut: id.optional(),
});
const SkemaPertanyaan = z.strictObject({
  id,
  jenis: z.literal("pertanyaan"),
  teks,
  ya: id.optional(),
  tidak: id.optional(),
});
const SkemaSelesai = z.strictObject({
  id,
  jenis: z.literal("selesai"),
  teks,
});

export const SkemaLangkah = z.discriminatedUnion("jenis", [SkemaMulai, SkemaLangkahBiasa, SkemaPertanyaan, SkemaSelesai]);

export const SkemaAlur = z
  .strictObject({
    versi: z.literal(1),
    judul: z.string().trim().min(1).max(100),
    deskripsi: z.string().max(300).optional(),
    langkah: z.array(SkemaLangkah).min(1).max(60),
  })
  .refine((a) => new Set(a.langkah.map((l) => l.id)).size === a.langkah.length, { message: "id langkah harus unik", path: ["langkah"] });

export type Langkah = z.infer<typeof SkemaLangkah>;
export type Alur = z.infer<typeof SkemaAlur>;
