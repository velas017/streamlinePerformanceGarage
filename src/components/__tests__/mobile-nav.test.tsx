import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import { MobileNav } from "@/components/layout/MobileNav";
import { primaryCta } from "@/content/navigation";
import { siteConfig } from "@/lib/site-config";

// The test router reports "/" as the current page (src/test/setup.ts), so a
// link to "/" is a link to the page the visitor is already on.
const items = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
] as const;

// jsdom has no showModal() or close(): stand in for the two things the menu
// relies on, the `open` attribute and the "close" event.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

function openMenu() {
  render(<MobileNav items={items} phone={siteConfig.primaryPhone} />);
  const trigger = screen.getByRole("button", { name: /open menu/i });
  fireEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  return trigger;
}

/** Stops jsdom from trying to load the page; the menu's own handler still runs. */
function tap(link: HTMLElement) {
  link.addEventListener("click", (event) => event.preventDefault());
  fireEvent.click(link);
}

describe("MobileNav", () => {
  it("closes when the link to the current page is tapped", () => {
    const trigger = openMenu();
    tap(screen.getByRole("link", { name: "Home", hidden: true }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("dialog", { hidden: true })).not.toHaveAttribute("open");
  });

  it("closes when Book now is tapped", () => {
    const trigger = openMenu();
    tap(screen.getByRole("link", { name: primaryCta.label, hidden: true }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("still closes from the Close button", () => {
    const trigger = openMenu();
    fireEvent.click(screen.getByRole("button", { name: /close menu/i, hidden: true }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
