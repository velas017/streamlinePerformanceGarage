import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Small uppercase label above a heading. Purely visual; never a heading itself.
 * The letter spacing is tighter under 360px so the longest one, the Instagram
 * handle, fits a 320px screen; `wrap-anywhere` keeps any longer one on the page.
 */
export function Eyebrow({ className, ...rest }: ComponentPropsWithoutRef<"p">) {
  return (
    <p
      className={cn(
        "font-sans text-xs font-semibold tracking-[0.1em] wrap-anywhere text-accent uppercase min-[360px]:tracking-[0.2em]",
        className,
      )}
      {...rest}
    />
  );
}
