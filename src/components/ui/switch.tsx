
import * as React from "react";
type Props = { id?: string; checked?: boolean; onCheckedChange?: (v: boolean) => void; className?: string };
export function Switch({ id, checked = false, onCheckedChange, className = "" }: Props) {
  return (
    <button
      id={id}
      onClick={() => onCheckedChange && onCheckedChange(!checked)}
      className={`inline-flex h-6 w-11 items-center rounded-full border transition ${checked ? "bg-black" : "bg-gray-200"} ${className}`}
      aria-pressed={checked}
      type="button"
    >
      <span className={`ml-0.5 inline-block h-5 w-5 transform rounded-full bg-white transition ${checked ? "translate-x-5" : ""}`}></span>
    </button>
  );
}
