// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Alur } from "../src/domain/alur.ts";
import { KepalaAlur } from "../src/features/editor/KepalaAlur.tsx";

afterEach(cleanup);

const alur: Alur = { versi: 1, judul: "Lama", langkah: [] };

function pasang() {
  const onUbah = vi.fn();
  const onMulaiBaru = vi.fn(() => "Alur baru");
  render(<KepalaAlur alur={alur} onUbah={onUbah} onMulaiBaru={onMulaiBaru} />);
  return { onUbah, onMulaiBaru, user: userEvent.setup() };
}

describe("KepalaAlur", () => {
  it("tidak menyimpan judul kosong", async () => {
    const { onUbah, user } = pasang();
    await user.clear(screen.getByLabelText("Judul alur"));
    expect(onUbah).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("Judul wajib diisi");
  });

  it("menyimpan judul yang terisi", async () => {
    const { onUbah, user } = pasang();
    await user.type(screen.getByLabelText("Judul alur"), "!");
    expect(onUbah).toHaveBeenLastCalledWith({ ...alur, judul: "Lama!" });
  });

  it("batal tidak menghapus apa pun dan mengembalikan fokus", async () => {
    const { onMulaiBaru, user } = pasang();
    const tombol = screen.getByRole("button", { name: "Mulai baru" });
    await user.click(tombol);
    await user.keyboard("{Escape}");
    expect(onMulaiBaru).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(tombol);
  });

  it("mengosongkan setelah dikonfirmasi", async () => {
    const { onMulaiBaru, user } = pasang();
    await user.click(screen.getByRole("button", { name: "Mulai baru" }));
    await user.click(screen.getByRole("button", { name: "Ya, mulai baru" }));
    expect(onMulaiBaru).toHaveBeenCalledOnce();
    expect(screen.getByLabelText<HTMLInputElement>("Judul alur").value).toBe("Alur baru");
    expect(document.activeElement).toBe(screen.getByLabelText("Judul alur"));
  });
});
