import { clsx } from "clsx";
import type { ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Joins Tailwind classes. Later classes win, so a page can override a component's default:
//   cn("h-9 px-4", isActive && "bg-primary", className)
export const cn = (...classes: ClassValue[]): string => {
  return twMerge(clsx(classes));
};
