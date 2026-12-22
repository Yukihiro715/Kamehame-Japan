// Index only published Korean paths whose copy is included in the reviewed title manifest.
import titles from "./ko-titles.json";
export function koreanIndexablePath(path: string): boolean {
  if (!/^\/ko(?:\/|$)/.test(path)) return false;
  const base = path.slice(3) || "/";
  const normalized = base.endsWith("/") ? base : base + "/";
  return Object.prototype.hasOwnProperty.call(titles, normalized);
}
