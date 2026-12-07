// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

vi.mock("@tauri-apps/api/core", () => ({
  isTauri: () => false,
  invoke: vi.fn(),
}));

describe("CareerAgent workspace shell", () => {
  afterEach(cleanup);

  it("shows an honest empty dashboard in browser preview", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: /good morning/i })).toBeTruthy();
    expect(screen.getByText(/desktop services available in app/i)).toBeTruthy();
    expect(screen.queryByText(/sample company/i)).toBeNull();
  });

  it("navigates to settings and exposes appearance choices", () => {
    render(<App />);

    fireEvent.click(within(screen.getByRole("navigation", { name: "Insights and settings" })).getByRole("button", { name: "Settings" }));

    expect(screen.getByRole("heading", { name: "Settings." })).toBeTruthy();
    expect(screen.getByRole("button", { name: /follow your windows appearance/i })).toBeTruthy();
  });
});
