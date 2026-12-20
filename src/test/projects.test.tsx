import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { Projects } from "@/components/Projects";

it("preserves the seven projects, their live sites and public repository paths", () => {
  render(<Projects />);
  const entries = screen.getAllByRole("article").map((article) => {
    const row = within(article);
    return [
      row.getByRole("heading").textContent,
      ...row.getAllByRole("link").map((link) => link.getAttribute("href")),
    ];
  });
  const github = "https://github.com/GokhanOfficial";
  expect(entries).toEqual([
    ["BeyinMaketi", github + "/BeyinMaketi"],
    ["SivasYemek", "https://yemek.geekhan.com", github + "/SivasYemek"],
    ["TelegramDrive", "https://drive.geekhan.com", github + "/telegramdrive"],
    ["GeekGameLibrary", "https://games.geekhan.com", github + "/GeekGameLibrary"],
    ["CaloriX", "https://calorix.geekhan.com"],
    ["DropFile", "https://tmp.geekhan.com", github + "/DropFile"],
    ["Distilla", "https://distilla.geekhan.com", github + "/Distilla"],
  ]);
});

it("gives each GitHub link a distinct accessible name", () => {
  render(<Projects />);
  const repoLinks = screen
    .getAllByRole("link")
    .filter((link) => link.getAttribute("href")?.startsWith("https://github.com/"));
  const labels = repoLinks.map((link) => link.getAttribute("aria-label"));
  expect(labels).toHaveLength(6);
  expect(new Set(labels).size).toBe(6);
  expect(labels.every((label) => label && label.includes("GitHub"))).toBe(true);
});

it("shows only the first two projects on the homepage", () => {
  render(<Projects limit={2} headingLevel="h3" />);
  expect(screen.getAllByRole("heading", { level: 3 }).map((node) => node.textContent)).toEqual([
    "BeyinMaketi",
    "SivasYemek",
  ]);
});
