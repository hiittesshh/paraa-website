"use client";

// Review-only switch (the same pattern as the bad-year prototypes): true when the page URL has ?prototypes.
// The server snapshot is always false, so the server-rendered HTML never contains anything gated on it.
import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};
const read = () => new URLSearchParams(window.location.search).has("prototypes");

export function usePrototypeMode(): boolean {
  return useSyncExternalStore(noSubscribe, read, () => false);
}
