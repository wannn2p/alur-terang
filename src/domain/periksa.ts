import type { Alur, Langkah } from "./alur.ts";

export type Temuan = {
  kode: string;
  tingkat: "galat" | "peringatan" | "info";
  pesan: string;
  langkahId?: string;
};

const kunciTeks = (teks: string) => teks.trim().toLowerCase();

// Tujuan yang valid dari satu langkah: tidak kosong dan id-nya memang ada.
function tujuanValid(l: Langkah, semuaId: Set<string>): string[] {
  const mentah: (string | undefined)[] = l.jenis === "pertanyaan" ? [l.ya, l.tidak] : l.jenis === "selesai" ? [] : [l.lanjut];
  return mentah.filter((t): t is string => !!t && semuaId.has(t));
}

// Semua id yang bisa dicapai dari titik awal (titik awal ikut dihitung).
function terjangkauDari(awal: string[], tetangga: Map<string, string[]>): Set<string> {
  const terlihat = new Set(awal);
  const antre = [...awal];
  // for...of pada array yang sedang bertambah tetap membaca elemen baru: ini yang membuat antre BFS.
  for (const sekarang of antre) {
    for (const t of tetangga.get(sekarang) ?? []) {
      if (!terlihat.has(t)) {
        terlihat.add(t);
        antre.push(t);
      }
    }
  }
  return terlihat;
}

export function periksa(alur: Alur): Temuan[] {
  const hasil: Temuan[] = [];
  const semuaId = new Set(alur.langkah.map((l) => l.id));
  const idMulai = alur.langkah.filter((l) => l.jenis === "mulai").map((l) => l.id);
  const idSelesai = alur.langkah.filter((l) => l.jenis === "selesai").map((l) => l.id);

  const tetangga = new Map(alur.langkah.map((l) => [l.id, tujuanValid(l, semuaId)]));
  const terjangkauDariMulai = terjangkauDari(idMulai, tetangga);

  const kemunculanTeks = new Map<string, number>();
  for (const l of alur.langkah) {
    const k = kunciTeks(l.teks);
    kemunculanTeks.set(k, (kemunculanTeks.get(k) ?? 0) + 1);
  }

  if (idMulai.length === 0) {
    hasil.push({ kode: "E01", tingkat: "galat", pesan: "Alur belum punya langkah Mulai." });
  }
  if (idMulai.length > 1) {
    hasil.push({ kode: "E02", tingkat: "galat", pesan: "Alur hanya boleh punya satu langkah Mulai." });
  }
  if (idSelesai.length === 0) {
    hasil.push({ kode: "E03", tingkat: "galat", pesan: "Alur belum punya langkah Selesai." });
  }

  for (const l of alur.langkah) {
    if ((l.jenis === "mulai" || l.jenis === "langkah") && !l.lanjut) {
      hasil.push({ kode: "E04", tingkat: "galat", langkahId: l.id, pesan: `Langkah “${l.teks}” belum punya langkah berikutnya.` });
    }
    if (l.jenis === "pertanyaan" && (!l.ya || !l.tidak)) {
      hasil.push({ kode: "E05", tingkat: "galat", langkahId: l.id, pesan: `Pertanyaan “${l.teks}” belum punya cabang Ya dan Tidak yang lengkap.` });
    }

    const tujuan: { arah: string; id: string | undefined }[] =
      l.jenis === "mulai" || l.jenis === "langkah"
        ? [{ arah: "", id: l.lanjut }]
        : l.jenis === "pertanyaan"
          ? [
              { arah: "Cabang Ya", id: l.ya },
              { arah: "Cabang Tidak", id: l.tidak },
            ]
          : [];

    for (const { arah, id } of tujuan) {
      if (!id) continue; // kosong sudah dilaporkan E04/E05
      const subjek = arah ? `${arah} pada “${l.teks}”` : `Langkah “${l.teks}”`;
      if (!semuaId.has(id)) {
        hasil.push({ kode: "E06", tingkat: "galat", langkahId: l.id, pesan: `${subjek} mengarah ke langkah yang sudah dihapus.` });
      } else if (id === l.id) {
        hasil.push({ kode: "E07", tingkat: "galat", langkahId: l.id, pesan: `${subjek} mengarah ke dirinya sendiri.` });
      }
    }

    // W01: tidak diperiksa bila tidak ada Mulai, karena E01 sudah menjelaskannya.
    if (idMulai.length > 0 && !terjangkauDariMulai.has(l.id)) {
      hasil.push({ kode: "W01", tingkat: "peringatan", langkahId: l.id, pesan: `Langkah “${l.teks}” tidak bisa dicapai dari Mulai.` });
    }

    // W02: langkah berada dalam putaran (kembali ke dirinya lewat langkah lain)
    // dan dari situ tidak ada jalan ke Selesai. Loop ke diri sendiri sudah dilaporkan E07.
    const lainnya = (tetangga.get(l.id) ?? []).filter((t) => t !== l.id);
    const dalamPutaran = terjangkauDari(lainnya, tetangga).has(l.id);
    const bisaKeSelesai = idSelesai.some((s) => terjangkauDari([l.id], tetangga).has(s));
    if (dalamPutaran && !bisaKeSelesai) {
      hasil.push({ kode: "W02", tingkat: "peringatan", langkahId: l.id, pesan: `Langkah “${l.teks}” berada dalam putaran yang tidak berujung ke Selesai.` });
    }

    if (l.jenis === "pertanyaan" && l.ya && l.ya === l.tidak) {
      hasil.push({ kode: "W03", tingkat: "peringatan", langkahId: l.id, pesan: `Pertanyaan “${l.teks}” mengarah ke tujuan yang sama untuk Ya dan Tidak.` });
    }

    if ((kemunculanTeks.get(kunciTeks(l.teks)) ?? 0) > 1) {
      hasil.push({ kode: "W04", tingkat: "peringatan", langkahId: l.id, pesan: `Teks langkah “${l.teks}” sama dengan langkah lain; pembaca bisa bingung.` });
    }

    if (l.teks.length > 80) {
      hasil.push({ kode: "I01", tingkat: "info", langkahId: l.id, pesan: `Teks langkah “${l.teks}” panjang; pertimbangkan dipecah.` });
    }
    if (l.jenis === "pertanyaan" && !l.teks.trim().endsWith("?")) {
      hasil.push({ kode: "I02", tingkat: "info", langkahId: l.id, pesan: `Pertanyaan “${l.teks}” sebaiknya berupa kalimat tanya.` });
    }
  }

  return hasil;
}
