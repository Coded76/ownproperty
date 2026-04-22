import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function to merge Tailwind CSS classes safely
 * Prevents class conflicts and applies the last rule when classes overlap
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
