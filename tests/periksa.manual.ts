import { SkemaAlur } from "../src/domain/alur.ts";
import { periksa } from "../src/domain/periksa.ts";

const mentah = {
  versi: 1,
  judul: "Uji",
  langkah: [
    { id: "a", jenis: "mulai", teks: "Mulai", lanjut: "b" },
    { id: "b", jenis: "selesai", teks: "Selesai" },
  ],
};

const alur = SkemaAlur.parse(mentah);
console.log(periksa(alur).map((t) => t.kode));
