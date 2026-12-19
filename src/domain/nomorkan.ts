import type { Alur, Langkah } from "./alur.ts";

export type LangkahBernomor = {
  nomor: number;
  langkah: Langkah;
  kalimat: string;
  terhubung: boolean; // true bila terjangkau dari Mulai
};

function tujuanDari(l: Langkah): (string | undefined)[] {
  if (l.jenis === "mulai" || l.jenis === "langkah") return [l.lanjut];
  if (l.jenis === "pertanyaan") return [l.ya, l.tidak];
  return [];
}

function akhiri(teks: string): string {
  return /[.?!]$/.test(teks) ? teks : teks + ".";
}

export function nomorkan(alur: Alur): LangkahBernomor[] {
  const berId = new Map(alur.langkah.map((l) => [l.id, l]));
  const nomorDari = new Map<string, number>();
  const urutan: Langkah[] = []; // urutan nomor = urutan penemuan

  const beriNomor = (l: Langkah) => {
    urutan.push(l);
    nomorDari.set(l.id, urutan.length);
  };

  // Penelusuran breadth-first; "urutan" sekaligus berfungsi sebagai antrean.
  const ditemukan = new Map<string, Set<string>>(); // langkah -> tujuan yang ia temukan pertama kali
  const mulai = alur.langkah.find((l) => l.jenis === "mulai");
  if (mulai) {
    beriNomor(mulai);
    for (let i = 0; i < urutan.length; i++) {
      const l = urutan[i];
      const baru = new Set<string>();
      for (const t of tujuanDari(l)) {
        if (t === undefined) continue;
        const tujuan = berId.get(t);
        if (tujuan && !nomorDari.has(t)) {
          beriNomor(tujuan);
          baru.add(t);
        }
      }
      ditemukan.set(l.id, baru);
    }
  }
  const jumlahTerhubung = urutan.length;

  // Langkah yang tidak terjangkau dinomori belakangan, sesuai urutan di data.
  for (const l of alur.langkah) {
    if (!nomorDari.has(l.id)) beriNomor(l);
  }

  const tujuanTeks = (t: string | undefined) => {
    const n = t === undefined ? undefined : nomorDari.get(t);
    return n === undefined ? "belum ada tujuan" : `lanjut ke langkah ${n}`;
  };

  return urutan.map((l, i) => {
    const nomor = i + 1;
    let kalimat = akhiri(l.teks);

    if (l.jenis === "pertanyaan") {
      kalimat += ` Jika ya, ${tujuanTeks(l.ya)}. Jika tidak, ${tujuanTeks(l.tidak)}.`;
    } else if (l.jenis === "selesai") {
      kalimat += " Akhir alur.";
    } else {
      const n = l.lanjut === undefined ? undefined : nomorDari.get(l.lanjut);
      if (l.lanjut === undefined || n === undefined) {
        kalimat += " Belum ada langkah berikutnya.";
      } else if (!(ditemukan.get(l.id)?.has(l.lanjut) && n === nomor + 1)) {
        kalimat += ` Lanjut ke langkah ${n}.`;
      }
    }

    return { nomor, langkah: l, kalimat, terhubung: nomor <= jumlahTerhubung };
  });
}
