// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import App from "../src/App.tsx";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("Tautan lompat ke diagram", () => {
  it("menjadi elemen fokus pertama dan mengarah ke pembungkus diagram yang selalu ada", async () => {
    const user = userEvent.setup();
    render(<App />);

    const tautan = screen.getByRole("link", { name: "Lompat ke diagram" });
    expect(tautan.className).toContain("sr-only");
    expect(tautan.className).toContain("focus:not-sr-only");

    await user.tab();
    expect(document.activeElement).toBe(tautan);

    const idTarget = tautan.getAttribute("href")?.replace(/^#/, "");
    expect(idTarget).toBeTruthy();

    const target = document.getElementById(idTarget!);
    expect(target).not.toBeNull();
    expect(target?.tabIndex).toBe(-1);
  });
});
