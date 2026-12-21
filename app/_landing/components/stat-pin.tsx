"use client";

import { useRef } from "react";
import { usePointerFollow } from "./use-pointer-follow";

export function StatPin() {
  const slot = useRef<HTMLSpanElement>(null);
  const pin = useRef<HTMLSpanElement>(null);
  usePointerFollow(slot, pin);
  return (
    <span ref={slot} className="stat-pin-slot" aria-hidden="true">
      <span ref={pin} className="stat-pin">
        +
      </span>
    </span>
  );
}
