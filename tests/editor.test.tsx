// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { EditorAlur } from "../src/features/editor/EditorAlur.tsx";

afterEach(cleanup);

async function tambah(user: UserEvent, teks: string) {
  await user.click(screen.getByRole("button", { name: "Tambah langkah" }));
  await user.type(screen.getByLabelText("Teks langkah"), teks);
  await user.click(screen.getByRole("button", { name: "Simpan" }));
}

describe("EditorAlur", () => {
  it("menambah langkah, memindahkan fokus, dan mengumumkan", async () => {
    const user = userEvent.setup();
    render(<EditorAlur />);
    await tambah(user, "Datang");
    expect(document.activeElement?.textContent).toContain("1. Mulai: Datang");
    expect(screen.getByText("Langkah ditambahkan")).toBeDefined();
  });

  it("mengubah langkah dan menautkannya", async () => {
    const user = userEvent.setup();
    render(<EditorAlur />);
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
    render(<EditorAlur />);
    await user.click(screen.getByRole("button", { name: "Tambah langkah" }));
    await user.click(screen.getByRole("button", { name: "Batal" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Tambah langkah" }));
  });
});
