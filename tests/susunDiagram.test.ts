import { describe, expect, it } from "vitest";
import type { Alur } from "../src/domain/alur.ts";
import { LEBAR_SIMPUL, susunDiagram, TINGGI_SIMPUL } from "../src/features/diagram/susunDiagram.ts";

const alur = (langkah: Alur["langkah"]): Alur => ({ versi: 1, judul: "Uji", langkah });

const bercabang = alur([
  { id: "l1", jenis: "mulai", teks: "Datang", lanjut: "l2" },
  { id: "l2", jenis: "pertanyaan", teks: "Pasien baru?", ya: "l3", tidak: "l4" },
  { id: "l3", jenis: "selesai", teks: "Daftar" },
  { id: "l4", jenis: "selesai", teks: "Antre" },
]);

describe("susunDiagram", () => {
  it("mengembalikan diagram kosong untuk alur kosong", () => {
    expect(susunDiagram(alur([]))).toEqual({ nodes: [], edges: [] });
  });

  it("memberi label Ya dan Tidak", () => {
    expect(susunDiagram(bercabang).edges.map((e) => e.label)).toEqual([undefined, "Ya", "Tidak"]);
  });

  it("menyusun dari atas ke bawah tanpa simpul cabang bertumpuk", () => {
    const [mulai, tanya, ya, tidak] = susunDiagram(bercabang).nodes;
    expect(tanya.position.y).toBeGreaterThan(mulai.position.y);
    expect(ya.position.y).toBeGreaterThan(tanya.position.y);
    expect(ya.position.x).not.toBe(tidak.position.x);
  });

  it("menggabungkan Ya dan Tidak yang tujuannya sama", () => {
    const { edges } = susunDiagram(
      alur([
        { id: "l1", jenis: "pertanyaan", teks: "Sama?", ya: "l2", tidak: "l2" },
        { id: "l2", jenis: "selesai", teks: "Beres" },
      ]),
    );
    expect(edges).toHaveLength(1);
    expect(edges[0].label).toBe("Ya / Tidak");
  });

  it("tidak menggambar tujuan putus atau tautan ke diri sendiri", () => {
    const { nodes, edges } = susunDiagram(
      alur([
        { id: "l1", jenis: "mulai", teks: "Datang", lanjut: "l9" },
        { id: "l2", jenis: "langkah", teks: "Ulang", lanjut: "l2" },
      ]),
    );
    expect(nodes).toHaveLength(2);
    expect(edges).toEqual([]);
  });

  it("membedakan bentuk tiap jenis dan menuliskan jenisnya", () => {
    const { nodes } = susunDiagram(bercabang);
    const [mulai, tanya, selesai] = nodes;
    expect(new Set([mulai, tanya, selesai].map((n) => `${n.style?.borderRadius}|${n.style?.border}`)).size).toBe(3);
    expect(tanya.data.label).toBe("2. Pertanyaan\nPasien baru?");
  });

  it("menata 30 langkah bercabang tanpa tumpang tindih", () => {
    const langkah: Alur["langkah"] = [{ id: "l1", jenis: "mulai", teks: "Datang", lanjut: "l2" }];
    for (let i = 2; i < 29; i += 3) {
      langkah.push(
        { id: `l${i}`, jenis: "pertanyaan", teks: "Lanjut?", ya: `l${i + 1}`, tidak: `l${i + 2}` },
        { id: `l${i + 1}`, jenis: "langkah", teks: "Jalur ya", lanjut: `l${i + 3}` },
        { id: `l${i + 2}`, jenis: "langkah", teks: "Jalur tidak", lanjut: `l${i + 3}` },
      );
    }
    langkah.push({ id: "l29", jenis: "selesai", teks: "Beres" });
    langkah.push({ id: "l30", jenis: "langkah", teks: "Terpisah" });

    const { nodes } = susunDiagram(alur(langkah));
    expect(nodes).toHaveLength(30);
    const bertumpuk = nodes.filter((a, i) =>
      nodes.slice(i + 1).some((b) => Math.abs(a.position.x - b.position.x) < LEBAR_SIMPUL && Math.abs(a.position.y - b.position.y) < TINGGI_SIMPUL),
    );
    expect(bertumpuk).toEqual([]);
  });

  it("menyebut tujuan pada ariaLabel tiap jenis simpul", () => {
    const { nodes } = susunDiagram(bercabang);
    expect(nodes.map((n) => n.ariaLabel)).toEqual([
      "Langkah 1, mulai: Datang. Lanjut ke langkah 2.",
      "Langkah 2, pertanyaan ya/tidak: Pasien baru? Jika ya, lanjut ke langkah 3. Jika tidak, lanjut ke langkah 4.",
      "Langkah 3, selesai: Daftar. Akhir alur.",
      "Langkah 4, selesai: Antre. Akhir alur.",
    ]);
  });

  it("menyebut tujuan kosong atau terhapus pada ariaLabel", () => {
    const { nodes } = susunDiagram(
      alur([
        { id: "l1", jenis: "mulai", teks: "Datang", lanjut: "l2" },
        { id: "l2", jenis: "pertanyaan", teks: "Lengkap?", ya: "hilang" },
        { id: "l3", jenis: "langkah", teks: "Menunggu", lanjut: "hilang" },
        { id: "l4", jenis: "langkah", teks: "Cadangan" },
      ]),
    );
    expect(nodes.map((n) => n.ariaLabel)).toEqual([
      "Langkah 1, mulai: Datang. Lanjut ke langkah 2.",
      "Langkah 2, pertanyaan ya/tidak: Lengkap? Jika ya, belum ada tujuan. Jika tidak, belum ada tujuan.",
      "Langkah 3, langkah: Menunggu. Belum ada langkah berikutnya.",
      "Langkah 4, langkah: Cadangan. Belum ada langkah berikutnya.",
    ]);
  });
});
