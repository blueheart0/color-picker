export type ClassValue = string | false | null | undefined;

/** Minimal class joiner. Swap for shadcn's `cn` (clsx + tailwind-merge) in your app if you prefer. */
export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}
