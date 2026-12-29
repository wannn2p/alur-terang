// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Alur } from "../src/domain/alur.ts";
import { PanelPemeriksa } from "../src/features/pemeriksa/PanelPemeriksa.tsx";

afterEach(cleanup);

function alurDengan(langkah: Alur["langkah"]): Alur {
  return { versi: 1, judul: "Uji", langkah };
}

describe("PanelPemeriksa", () => {
  it("menampilkan status aman tanpa daftar saat tidak ada temuan", () => {
    render(
      <PanelPemeriksa
        alur={alurDengan([
          { id: "m", jenis: "mulai", teks: "Buka loket", lanjut: "s" },
          { id: "s", jenis: "selesai", teks: "Selesai" },
        ])}
      />,
    );
    const bagian = screen.getByRole("region", { name: "Pemeriksaan alur" });
    expect(within(bagian).getByRole("status").textContent).toBe("Tidak ada masalah ditemukan.");
    expect(within(bagian).queryByRole("list")).toBeNull();
  });

  it("mengurutkan temuan dari galat, peringatan, lalu info", () => {
    render(
      <PanelPemeriksa
        alur={alurDengan([
          { id: "m", jenis: "mulai", teks: "Mulai", lanjut: "q" },
          { id: "q", jenis: "pertanyaan", teks: "Sudah daftar", ya: "s", tidak: "s" },
          { id: "s", jenis: "selesai", teks: "Selesai" },
          { id: "x", jenis: "langkah", teks: "Terpisah" },
        ])}
      />,
    );
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    const tingkat = items.map((li) => li.textContent?.match(/\b(Galat|Peringatan|Info)\b/)?.[1]);
    expect(tingkat).toEqual(["Galat", "Peringatan", "Peringatan", "Info"]);
    expect(screen.getByRole("status").textContent).toBe("4 temuan ditemukan.");
  });

  it("mengawali temuan dengan nomor langkah sesuai nomorkan", () => {
    render(
      <PanelPemeriksa
        alur={alurDengan([
          { id: "m", jenis: "mulai", teks: "Mulai", lanjut: "l" },
          { id: "l", jenis: "langkah", teks: "Proses" },
          { id: "s", jenis: "selesai", teks: "Selesai" },
        ])}
      />,
    );
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items[0].textContent).toContain("Langkah 2:");
  });

  it("merender pertanyaan dengan dua cabang terhapus tanpa key duplikat", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <PanelPemeriksa
          alur={alurDengan([
            { id: "m", jenis: "mulai", teks: "Mulai", lanjut: "q" },
            { id: "q", jenis: "pertanyaan", teks: "Lanjut?", ya: "hilang-1", tidak: "hilang-2" },
            { id: "s", jenis: "selesai", teks: "Selesai" },
          ])}
        />,
      );
      const items = within(screen.getByRole("list")).getAllByRole("listitem");
      expect(items).toHaveLength(3);
      expect(items[0].textContent).toContain("Cabang Ya");
      expect(items[1].textContent).toContain("Cabang Tidak");
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });
});
