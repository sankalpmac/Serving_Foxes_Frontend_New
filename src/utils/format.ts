// "not_called" -> "Not Called", "no answer" -> "No Answer" (same as the old app)
export const humanize = (value: string): string => {
  return value
    .split(/[\s_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Returns a clickable https:// address when the text looks like a website, otherwise null.
export const toUrl = (value: string | null): string | null => {
  if (!value) return null;
  const text = value.trim();
  if (/^https?:\/\/\S+$/i.test(text)) return text;
  const looksLikeDomain =
    /^(www\.|[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,})([/:?#]\S*)?$/i.test(text);
  if (!text.includes("@") && !/\s/.test(text) && looksLikeDomain)
    return `https://${text}`;
  return null;
};
