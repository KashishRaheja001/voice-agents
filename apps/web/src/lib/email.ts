// Plain string checks instead of a regex, which avoids backtracking.
export function isEmail(value: string) {
  if (value.length > 200 || /\s/.test(value)) return false;
  const parts = value.split("@");
  if (parts.length !== 2 || !parts[0]) return false;
  const dot = parts[1].lastIndexOf(".");
  return dot > 0 && parts[1].length - dot - 1 >= 2;
}
