import { SkemaAlur } from "../src/domain/alur.ts";

const ok = {
  versi: 1,
  judul: "Uji",
  langkah: [
    { id: "a", jenis: "mulai", teks: "Mulai", lanjut: "b" },
    { id: "b", jenis: "selesai", teks: "Selesai" },
  ],
};

console.log(SkemaAlur.safeParse(ok).success);
console.log(SkemaAlur.safeParse({ ...ok, langkah: [ok.langkah[0], { id: "a", jenis: "selesai", teks: "x" }] }).success);
console.log(SkemaAlur.safeParse({ ...ok, langkah: [ok.langkah[0], { id: "b", jenis: "selesai", teks: "x", lanjut: "a" }] }).success);
console.log(SkemaAlur.safeParse({ ...ok, langkah: [] }).success);
