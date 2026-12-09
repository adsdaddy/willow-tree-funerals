import { pickVisit, type Visit } from "../../../shared/attribution";

const KEY = "wt_visit";

export function getVisit(): Visit | undefined {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") ?? undefined;
  } catch {
    return undefined;
  }
}

export function rememberVisit(): void {
  try {
    const next = { landing: location.href.slice(0, 512), referrer: document.referrer.slice(0, 512), at: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(pickVisit(getVisit() ?? null, next)));
  } catch {
    // Storage blocked: the enquiry still sends, just without a source.
  }
}
