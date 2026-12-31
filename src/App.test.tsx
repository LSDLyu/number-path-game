// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://edu.alading.org/"}

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "./App";

vi.mock("./NumberPathGame", () => ({ NumberPathGame: () => null }));

const origin = "https://edu.alading.org";
const zh = origin + "/games/number-path/";
const en = origin + "/en/games/number-path/?lang=en";

afterEach(() => {
  cleanup();
  document.querySelector('link[rel="canonical"]')?.remove();
});

it("keeps the default Chinese address clean even on an English browser", () => {
  window.history.replaceState(null, "", zh);
  render(<App />);
  expect(window.location.href).toBe(zh);
  expect(document.documentElement.lang).toBe("zh-Hans");
  expect(screen.getByRole("link", { name: "Switch to English" }).getAttribute("href")).toBe(en);
});

it("honors explicit English and switches both ways without losing query fields or fragments", () => {
  const link = document.createElement("link");
  link.rel = "canonical";
  link.href = zh;
  document.head.append(link);
  window.history.replaceState({ level: 3 }, "", "/games/number-path?ref=a%20b&lang=en&ref=2#board");
  render(<App />);
  const english = origin + "/en/games/number-path/?ref=a%20b&ref=2&lang=en#board";
  const chinese = zh + "?ref=a%20b&ref=2#board";
  expect(window.location.href).toBe(english);
  expect(link.href).toBe(en);
  const switchToChinese = screen.getByRole("link", { name: "切换到中文" });
  expect(switchToChinese.getAttribute("href")).toBe(chinese);
  fireEvent.click(switchToChinese);
  expect(window.location.href).toBe(chinese);
  expect(link.href).toBe(zh);
  fireEvent.click(screen.getByRole("link", { name: "Switch to English" }));
  expect(window.location.href).toBe(english);
  expect(link.href).toBe(en);
  expect(window.history.state).toEqual({ level: 3 });
});

it("keeps the original standalone behavior outside the exact game entry", () => {
  window.history.replaceState(null, "", "/games/number-path/demo?lang=zh#board");
  render(<App />);
  expect(window.location.href).toBe(origin + "/games/number-path/demo?lang=zh#board");
  expect(screen.getByRole("link", { name: "Switch to English" }).getAttribute("href")).toBe("?lang=en");
});
