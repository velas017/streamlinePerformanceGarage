import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyrightYear } from "@/components/layout/CopyrightYear";

/** A page built in 2026 and opened the following January. */
function openInJanuary2027() {
  vi.useFakeTimers({ now: new Date("2027-01-02T12:00:00Z"), toFake: ["Date"] });
}

describe("CopyrightYear", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("sends the build year in the page's HTML", () => {
    openInJanuary2027();
    expect(renderToString(<CopyrightYear builtIn={2026} />)).toBe("2026");
  });

  it("shows the visitor's year once the page is open, without a hydration error", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = renderToString(<CopyrightYear builtIn={2026} />);
    document.body.append(container);
    openInJanuary2027();

    render(<CopyrightYear builtIn={2026} />, { container, hydrate: true });

    expect(container).toHaveTextContent("2027");
    expect(errors).not.toHaveBeenCalled();
  });
});
