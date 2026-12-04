// Topic-matched calls to action and money-page links for blog posts, plus title/description
// overrides for posts in the blog_posts table (that table has no SEO title column).
// Used by the blog article page (client) and the server-side SEO head (server/seoHead.ts).

export type MoneyLink = { label: string; href: string };

export type BlogTopic = {
  key: "cost" | "catholic" | "cultural" | "prearranged" | "cremation" | "burial" | "general";
  heading: string;
  text: string;
  pageLabel: string;
  pageHref: string;
  links: MoneyLink[];
};

const OFFICES: MoneyLink[] = [
  { label: "Funeral director Kogarah", href: "/funeral-director-kogarah" },
  { label: "Funeral director Sutherland", href: "/funeral-director-sutherland" },
  { label: "Funeral director Campbelltown", href: "/funeral-director-campbelltown" },
];

const PRICING: MoneyLink = { label: "Funeral prices", href: "/pricing" };

export const BLOG_TOPICS: Record<BlogTopic["key"], BlogTopic> = {
  cost: {
    key: "cost",
    heading: "Want a clear price for your family?",
    text: "Our prices are published, and every family gets an itemised written quote before anything is booked. Call Bruce for a quote or see the full price list.",
    pageLabel: "Get an itemised quote",
    pageHref: "/pricing",
    links: [
      { label: "Cremation services", href: "/services/cremation" },
      { label: "Burial services", href: "/services/burial" },
      ...OFFICES,
    ],
  },
  catholic: {
    key: "catholic",
    heading: "Arranging a Catholic funeral in Sydney?",
    text: "We arrange the rosary, Requiem Mass and burial or cremation with your parish priest, and we look after every detail in between.",
    pageLabel: "Catholic funerals",
    pageHref: "/services/catholic-funerals",
    links: [PRICING, { label: "Burial services", href: "/services/burial" }, ...OFFICES],
  },
  cultural: {
    key: "cultural",
    heading: "Honouring your family's traditions",
    text: "We arrange funerals for every faith and culture across Sydney, working with your priest, community and family so the customs are done right.",
    pageLabel: "Our funeral services",
    pageHref: "/services/funeral-services",
    links: [
      { label: "Catholic and religious funerals", href: "/services/catholic-funerals" },
      { label: "Repatriation overseas", href: "/services/repatriation" },
      PRICING,
      ...OFFICES,
    ],
  },
  prearranged: {
    key: "prearranged",
    heading: "Planning ahead?",
    text: "Pre-arrange a funeral at today's prices, with your wishes written down so your family isn't left guessing. No obligation.",
    pageLabel: "Pre-arranged funerals",
    pageHref: "/services/pre-arranged-funerals",
    links: [PRICING, ...OFFICES],
  },
  cremation: {
    key: "cremation",
    heading: "Arranging a cremation in Sydney?",
    text: "From a simple direct cremation to a full service with viewing, we explain every option and give you an itemised written quote.",
    pageLabel: "Cremation services",
    pageHref: "/services/cremation",
    links: [PRICING, ...OFFICES],
  },
  burial: {
    key: "burial",
    heading: "Arranging a burial in Sydney?",
    text: "We arrange burials at every Sydney cemetery, with a full service or a graveside farewell, and an itemised written quote.",
    pageLabel: "Burial services",
    pageHref: "/services/burial",
    links: [{ label: "Graveside services", href: "/services/graveside-services" }, PRICING, ...OFFICES],
  },
  general: {
    key: "general",
    heading: "Need help arranging a funeral?",
    text: "Call Bruce Missen directly. We're a family-owned funeral home with offices in Hurstville and Macquarie Links.",
    pageLabel: "Our funeral services",
    pageHref: "/services/funeral-services",
    links: [PRICING, { label: "Cremation services", href: "/services/cremation" }, ...OFFICES],
  },
};

// First match wins, so cost comes before cremation and burial ("cremation cost" is a cost post).
const RULES: [BlogTopic["key"], RegExp][] = [
  ["cost", /cost|price|pricing|afford|cheap|budget|fee|disbursement|inflation|plot/],
  ["catholic", /catholic|rosary|requiem|novena|parish|priest|vigil|commendation/],
  ["cultural", /greek|orthodox|lebanese|maronite|vietnam|buddhist|muslim|islam|hindu|jewish|chinese|italian|filipino|korean|samoan|tongan|culture|cultural|customs|multi-?faith|multilingual|interpreter|religious|trisagion/],
  ["prearranged", /pre-?arrang|pre-?plan|prepaid|pre-?paid|funeral-bond|funeral-plan|planning-ahead|plan-ahead|pre-payment|in-advance|funeral-wishes|funeral-preferences|wills/],
  ["cremation", /cremat|ashes|ash-|urn/],
  ["burial", /burial|bury|cemetery|grave|interment|headstone/],
];

export function topicForPost(slug: string, tags?: string | null): BlogTopic {
  const haystack = `${slug} ${tags ?? ""}`.toLowerCase();
  const hit = RULES.find(([, re]) => re.test(haystack));
  return BLOG_TOPICS[hit ? hit[0] : "general"];
}

// New titles and descriptions for high-impression cost posts with very low CTR (Search Console, 90 days to 4 Dec 2026).
export const BLOG_SEO_OVERRIDES: Record<string, { title: string; description: string }> = {
  "funeral-price-list-whats-included-in-sydney": {
    title: "Funeral Cost in Sydney & NSW: Itemised Price List (2026)",
    description:
      "How much a funeral costs in Sydney and NSW, line by line: director fees, cemetery or crematorium, disbursements. See real prices and get an itemised quote.",
  },
  "direct-cremation-vs-full-funeral-cost-2026-guide": {
    title: "Cremation Cost in Australia: Direct vs Full Funeral (2026)",
    description:
      "What cremation costs in Australia and Sydney, direct cremation vs a full funeral with a service, and what drives the price. Itemised quotes from a family-owned director.",
  },
  "burial-plot-prices-sydney": {
    title: "How Much Is a Burial Plot in Sydney? 2026 Costs",
    description:
      "Burial plot costs in Sydney and NSW: interment rights, cemetery fees, levies and weekend surcharges, plus practical ways to keep the total down.",
  },
  "affordable-funerals-sydney-guide": {
    title: "Affordable Funerals and Cremation in Sydney (2026 Guide)",
    description:
      "Low-cost funeral and cremation options in Sydney, what NSW families typically pay and how to compare quotes. Family-owned, published prices, itemised quotes.",
  },
  "full-funeral-service-cost-explained-for-families": {
    title: "Average Funeral Cost in Australia: Full Service (2026)",
    description:
      "What a full funeral service costs in Australia and Sydney, item by item: director fees, burial or cremation, venue, flowers. Plan ahead without surprises.",
  },
};
