import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/** Pass caller overrides last so they win when Tailwind utilities conflict. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
