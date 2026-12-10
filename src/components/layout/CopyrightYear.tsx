"use client";

import { useSyncExternalStore } from "react";

/** The year never changes while a page is open, so there is nothing to listen for. */
const subscribe = () => () => {};
const currentYear = () => new Date().getFullYear();

export interface CopyrightYearProps {
  /** The year the page was built in: what the server sent, shown until the browser takes over. */
  readonly builtIn: number;
}

/**
 * The current year for the copyright line. Pages are built once and served for
 * months, so the year in the HTML goes stale every January until the next
 * deploy; the visitor's browser corrects it.
 */
export function CopyrightYear({ builtIn }: CopyrightYearProps) {
  return useSyncExternalStore(subscribe, currentYear, () => builtIn);
}
