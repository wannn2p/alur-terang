// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DRAF_KOSONG } from "../src/features/editor/draf.ts";
import { FormulirLangkah } from "../src/features/editor/FormulirLangkah.tsx";

afterEach(cleanup);

const opsi = [
  { id: "l1", label: "1. Datang" },
  { id: "l2", label: "2. Antre" },
];

function pasang(props: Partial<Parameters<typeof FormulirLangkah>[0]> = {}) {
  const onSimpan = vi.fn(() => null);
  render(<FormulirLangkah judul="Tambah langkah" awal={DRAF_KOSONG} idSendiri={null} opsi={opsi} onSimpan={onSimpan} onBatal={() => {}} {...props} />);
  return { onSimpan, user: userEvent.setup() };
}

describe("FormulirLangkah", () => {
  it("mengirim draf yang diisi", async () => {
    const { onSimpan, user } = pasang();
    await user.type(screen.getByLabelText("Teks langkah"), "Bayar");
    await user.selectOptions(screen.getByLabelText("Langkah berikutnya"), "l2");
    await user.click(screen.getByRole("button", { name: "Simpan" }));
    expect(onSimpan).toHaveBeenCalledWith({ ...DRAF_KOSONG, teks: "Bayar", lanjut: "l2" });
  });

  it("menampilkan dua dropdown untuk pertanyaan", async () => {
    const { user } = pasang();
    await user.click(screen.getByLabelText("Pertanyaan ya/tidak"));
    expect(screen.getByLabelText("Jika ya")).toBeDefined();
    expect(screen.getByLabelText("Jika tidak")).toBeDefined();
    expect(screen.queryByLabelText("Langkah berikutnya")).toBeNull();
  });

  it("tidak menawarkan diri sendiri sebagai tujuan", () => {
    pasang({ idSendiri: "l2" });
    expect(screen.queryByRole("option", { name: "2. Antre" })).toBeNull();
  });

  it("menandai tujuan yang sudah dihapus", () => {
    pasang({ awal: { ...DRAF_KOSONG, lanjut: "l9" } });
    expect(screen.getByRole<HTMLOptionElement>("option", { name: "(langkah sudah dihapus)" }).selected).toBe(true);
  });

  it("mengumumkan galat dan memindahkan fokus ke teks", async () => {
    const { user } = pasang({ onSimpan: () => "teks-tidak-valid" });
    await user.click(screen.getByRole("button", { name: "Simpan" }));
    expect(screen.getByRole("alert").textContent).toContain("Teks wajib diisi");
    expect(document.activeElement).toBe(screen.getByLabelText("Teks langkah"));
  });
});
