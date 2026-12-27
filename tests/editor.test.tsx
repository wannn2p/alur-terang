// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import type { Alur } from "../src/domain/alur.ts";
import { EditorAlur } from "../src/features/editor/EditorAlur.tsx";

afterEach(cleanup);

function Uji() {
  const [alur, setAlur] = useState<Alur>({ versi: 1, judul: "Uji", langkah: [] });
  return <EditorAlur alur={alur} onUbah={setAlur} />;
}

async function tambah(user: UserEvent, teks: string) {
  await user.click(screen.getByRole("button", { name: "Tambah langkah" }));
  await user.type(screen.getByLabelText("Teks langkah"), teks);
  await user.click(screen.getByRole("button", { name: "Simpan" }));
}

describe("EditorAlur", () => {
  it("menambah langkah, memindahkan fokus, dan mengumumkan", async () => {
    const user = userEvent.setup();
    render(<Uji />);
    await tambah(user, "Datang");
    expect(document.activeElement?.textContent).toContain("1. Mulai: Datang");
    expect(screen.getByText("Langkah ditambahkan")).toBeDefined();
  });

  it("mengubah langkah dan menautkannya", async () => {
    const user = userEvent.setup();
    render(<Uji />);
    await tambah(user, "Datang");
    await tambah(user, "Antre");
    expect(screen.getByText("Belum terhubung dari Mulai")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Ubah langkah 1: Datang" }));
    await user.selectOptions(screen.getByLabelText("Langkah berikutnya"), "2. Antre");
    await user.click(screen.getByRole("button", { name: "Simpan" }));
    expect(screen.queryByText("Belum terhubung dari Mulai")).toBeNull();
    expect(screen.getByText("Langkah diperbarui")).toBeDefined();
  });

  it("batal mengembalikan fokus ke tombol pemicu", async () => {
    const user = userEvent.setup();
    render(<Uji />);
    await user.click(screen.getByRole("button", { name: "Tambah langkah" }));
    await user.click(screen.getByRole("button", { name: "Batal" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Tambah langkah" }));
  });

  async function duaTertaut(user: UserEvent) {
    render(<Uji />);
    await tambah(user, "Datang");
    await tambah(user, "Antre");
    await user.click(screen.getByRole("button", { name: "Ubah langkah 1: Datang" }));
    await user.selectOptions(screen.getByLabelText("Langkah berikutnya"), "2. Antre");
    await user.click(screen.getByRole("button", { name: "Simpan" }));
  }

  it("menyebut perujuk, lalu menghapus setelah dikonfirmasi", async () => {
    const user = userEvent.setup();
    await duaTertaut(user);
    await user.click(screen.getByRole("button", { name: "Hapus langkah 2: Antre" }));
    expect(screen.getByText(/langkah 1 \(Langkah berikutnya\)/)).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Ya, hapus" }));
    expect(screen.queryByRole("button", { name: "Hapus langkah 2: Antre" })).toBeNull();
    expect(screen.getByText("Langkah dihapus")).toBeDefined();
    expect(document.activeElement?.textContent).toContain("1. Mulai: Datang");
  });

  it("Escape membatalkan dan mengembalikan fokus", async () => {
    const user = userEvent.setup();
    await duaTertaut(user);
    const tombol = screen.getByRole("button", { name: "Hapus langkah 2: Antre" });
    await user.click(tombol);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Batal" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "Ya, hapus" })).toBeNull();
    expect(document.activeElement).toBe(tombol);
  });
});
