import { sourceOf, type Visit } from "../shared/attribution";

export async function forwardToEngine(lead: {
  name: string;
  phone: string;
  email?: string;
  topic: string;
  message: string;
  pageUrl: string;
  visit?: Visit;
}): Promise<boolean> {
  const url = process.env.LEAD_ENGINE_URL?.replace(/\/+$/, "");
  const site = process.env.LEAD_ENGINE_SITE;
  const token = process.env.LEAD_ENGINE_SITE_TOKEN;

  if (!url || !site || !token) {
    return false;
  }

  const body: Record<string, unknown> = {
    name: lead.name,
    phone: lead.phone,
    topic: lead.topic,
    message: lead.message.slice(0, 2000),
    consent: true,
    page_url: lead.pageUrl,
  };

  if (lead.visit) {
    // Slices match the engine's limits: a longer value would reject the whole lead.
    const from = sourceOf(lead.visit);
    body.page_url = (lead.visit.landing || lead.pageUrl).slice(0, 512);
    body.utm_source = from.source.slice(0, 255);
    body.utm_medium = from.medium.slice(0, 255);
    if (from.campaign) body.utm_campaign = from.campaign.slice(0, 255);
    if (lead.visit.referrer) body.referrer = lead.visit.referrer.slice(0, 512);
  }

  if (lead.email && lead.email.length > 0) {
    body.email = lead.email;
  }

  try {
    const res = await fetch(`${url}/api/site/le/v1/contact`, {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        "content-type": "application/json",
        "x-lead-engine-site": site,
        "x-lead-engine-token": token,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      console.error("[leadEngine] forward failed", res.status);
      return false;
    }

    const data = await res.json();
    return data.ok === true;
  } catch (err) {
    console.error("[leadEngine] forward failed", err instanceof Error ? err.message : String(err));
    return false;
  }
}