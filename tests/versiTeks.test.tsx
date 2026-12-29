// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { Alur } from "../src/domain/alur.ts";
import { VersiTeks } from "../src/features/teks/VersiTeks.tsx";

afterEach(cleanup);

function alurDengan(langkah: Alur["langkah"]): Alur {
  return { versi: 1, judul: "Uji", langkah };
}

describe("VersiTeks", () => {
  it("menampilkan teks kosong tanpa daftar saat alur kosong", () => {
    render(<VersiTeks alur={alurDengan([])} />);
    const bagian = screen.getByRole("region", { name: "Versi teks" });
    expect(within(bagian).getByText("Belum ada langkah untuk ditampilkan.")).toBeTruthy();
    expect(within(bagian).queryByRole("list")).toBeNull();
    expect(within(bagian).queryByRole("heading", { level: 3 })).toBeNull();
  });

  it("menampilkan satu daftar saat semua langkah terhubung", () => {
    render(
      <VersiTeks
        alur={alurDengan([
          { id: "a", jenis: "mulai", teks: "Buka loket", lanjut: "b" },
          { id: "b", jenis: "langkah", teks: "Serahkan berkas", lanjut: "c" },
          { id: "c", jenis: "selesai", teks: "Selesai" },
        ])}
      />,
    );
    const daftar = screen.getAllByRole("list");
    expect(daftar).toHaveLength(1);
    expect(within(daftar[0]).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  });

  it("memisahkan langkah belum terhubung dengan nomor start lanjutan", () => {
    render(
      <VersiTeks
        alur={alurDengan([
          { id: "a", jenis: "mulai", teks: "Buka loket", lanjut: "b" },
          { id: "b", jenis: "selesai", teks: "Selesai" },
          { id: "c", jenis: "langkah", teks: "Langkah terpisah 1" },
          { id: "d", jenis: "langkah", teks: "Langkah terpisah 2" },
        ])}
      />,
    );
    const daftar = screen.getAllByRole("list");
    expect(daftar).toHaveLength(2);
    expect(within(daftar[0]).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("heading", { level: 3, name: "Belum terhubung dari Mulai" })).toBeTruthy();
    expect(daftar[1].getAttribute("start")).toBe("3");
    expect(within(daftar[1]).getAllByRole("listitem")).toHaveLength(2);
  });

  it("hanya merender kelompok belum terhubung saat tidak ada langkah Mulai", () => {
    render(
      <VersiTeks
        alur={alurDengan([
          { id: "a", jenis: "langkah", teks: "Langkah satu" },
          { id: "b", jenis: "langkah", teks: "Langkah dua" },
        ])}
      />,
    );
    const daftar = screen.getAllByRole("list");
    expect(daftar).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 3, name: "Belum terhubung dari Mulai" })).toBeTruthy();
    expect(daftar[0].getAttribute("start")).toBe("1");
    expect(within(daftar[0]).getAllByRole("listitem")).toHaveLength(2);
  });
});
