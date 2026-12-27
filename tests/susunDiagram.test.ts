import { describe, expect, it } from "vitest";
import type { Alur } from "../src/domain/alur.ts";
import { susunDiagram } from "../src/features/diagram/susunDiagram.ts";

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
});
