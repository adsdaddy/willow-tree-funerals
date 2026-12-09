// Where a form lead came from. Pure functions: the browser decides which visit to remember, the server what to send.
export type Visit = { landing: string; referrer: string; at: number };

const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia)\./;
const OWN = /(^|\.)willowtreefunerals\.com\.au$/;
const parse = (s: string) => {
  try {
    return new URL(s);
  } catch {
    return null;
  }
};

export function sourceOf(v: { landing: string; referrer: string }) {
  const q = parse(v.landing)?.searchParams ?? new URLSearchParams();
  const ref = parse(v.referrer)?.hostname ?? "";
  const campaign = q.get("utm_campaign") ?? q.get("gad_campaignid") ?? undefined;
  const as = (source: string, medium: string, label: string) => ({ source, medium, label, campaign });
  if (q.has("gclid") || q.has("gbraid") || q.has("wbraid")) return as("google", "cpc", "Google Ads");
  const utm = q.get("utm_source");
  if (utm) return as(utm, q.get("utm_medium") ?? "referral", `Tagged link: ${utm}`);
  if (q.has("fbclid")) return as("facebook", "social", "Facebook or Instagram");
  if (!ref || OWN.test(ref)) return as("direct", "none", "Direct (typed address, bookmark or unknown)");
  const engine = ref.match(SEARCH);
  if (engine) return as(engine[2], "organic", "Free search result");
  return as(ref, "referral", `Link on ${ref}`);
}

const rank = (v: Visit) => {
  const { medium } = sourceOf(v);
  return medium === "none" ? 0 : /^(cpc|ppc|paid)/.test(medium) ? 2 : 1;
};

/** Remember for 30 days (the Google Ads window). A later direct or free visit never overwrites an ad click. */
export function pickVisit(stored: Visit | null, next: Visit): Visit {
  if (!stored || !(next.at - stored.at < 30 * 86_400_000)) return next;
  return rank(next) > 0 && rank(next) >= rank(stored) ? next : stored;
}

/** The plain-English line at the top of the enquiry email. */
export function cameFromLines(v: Visit | undefined): string[] {
  if (!v) return [];
  const page = parse(v.landing)?.pathname ?? "unknown";
  return [`Came from: ${sourceOf(v).label.slice(0, 80)} (first page: ${page.slice(0, 120)})`, ""];
}
