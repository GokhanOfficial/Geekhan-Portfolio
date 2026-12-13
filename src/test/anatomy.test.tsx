import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Anatomy } from "@/components/Anatomy";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("keeps the poster without requesting the MRI when a WebGL2 context is unavailable", async () => {
  vi.stubGlobal("WebGL2RenderingContext", class {});
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  const { container } = render(<Anatomy />);
  await waitFor(() =>
    expect(container.querySelector(".anatomy-layer")).toHaveAttribute("data-state", "fallback"),
  );
  expect(screen.getByRole("img")).toHaveAttribute("src", "/anatomy/print.webp");
  expect(screen.queryByRole("group")).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});
