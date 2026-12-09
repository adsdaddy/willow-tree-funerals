import { notifyOwner } from "./_core/notification";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { sendFormEmail } from "./email";
import { forwardToEngine } from "./leadEngine";
import { cameFromLines } from "../shared/attribution";
import { blogPosts } from "../drizzle/schema";
import { desc, eq, and } from "drizzle-orm";

// A broken source value must never block an enquiry, hence catch().
const visitSchema = z.object({ landing: z.string(), referrer: z.string(), at: z.number() }).optional().catch(undefined);

export const appRouter = router({
  system: systemRouter,

  // ── Contact form  -  sends email notification to Bruce ──────────────────────
  contact: router({
    submit: publicProcedure
      .input(
        z.object({
          name: z.string().min(1, "Name is required"),
          phone: z.string().min(6, "Phone number is required"),
          email: z.string().email().optional().or(z.literal("")),
          suburb: z.string().optional(),
          enquiryType: z.string().optional(),
          message: z.string().optional(),
          visit: visitSchema,
        })
      )
      .mutation(async ({ input }) => {
        const lines = [
          `Name: ${input.name}`,
          `Phone: ${input.phone}`,
          `Email: ${input.email || "Not provided"}`,
          `Suburb: ${input.suburb || "Not provided"}`,
          `Enquiry Type: ${input.enquiryType || "Not specified"}`,
          ``,
          `Message:`,
          input.message || "(No message provided)",
          ``,
          `---`,
          `Submitted via willowtreefunerals.com.au/contact`,
          `Reply to: director@willowtreefunerals.com.au | 02 8776 1667`,
        ];
        const content = [...cameFromLines(input.visit), ...lines].join("\n");
        const sent = await notifyOwner({
          title: `New Funeral Enquiry from ${input.name}  -  ${input.phone}`,
          content,
        });
        const forwarded = await forwardToEngine({
          name: input.name,
          phone: input.phone,
          email: input.email || undefined,
          topic: `Funeral enquiry: ${input.enquiryType || "General"}`,
          message: content,
          pageUrl: "https://willowtreefunerals.com.au/contact",
          visit: input.visit,
        });
        if (!forwarded) {
          await sendFormEmail({
            subject: `New Funeral Enquiry from ${input.name}  -  ${input.phone}`,
            body: content,
            replyTo: input.email || undefined,
          });
        }
        return { success: true, notified: sent };
      }),
  }),

  // ── Pre-arrangement enquiry  -  multi-step form ─────────────────────────────
  preArrange: router({
    submit: publicProcedure
      .input(
        z.object({
          serviceType: z.string().min(1, "Service type is required"),
          timeframe: z.string().optional(),
          name: z.string().min(1, "Name is required"),
          phone: z.string().min(6, "Phone number is required"),
          email: z.string().email().optional().or(z.literal("")),
          suburb: z.string().optional(),
          notes: z.string().optional(),
          visit: visitSchema,
        })
      )
      .mutation(async ({ input }) => {
        const lines = [
          `PRE-ARRANGEMENT ENQUIRY`,
          ``,
          `Service Type: ${input.serviceType}`,
          `Timeframe: ${input.timeframe || "Not specified"}`,
          ``,
          `Contact Details:`,
          `Name: ${input.name}`,
          `Phone: ${input.phone}`,
          `Email: ${input.email || "Not provided"}`,
          `Suburb: ${input.suburb || "Not provided"}`,
          ``,
          `Notes:`,
          input.notes || "(No notes provided)",
          ``,
          `---`,
          `Submitted via willowtreefunerals.com.au/pre-arrange`,
          `Reply to: director@willowtreefunerals.com.au | 02 8776 1667`,
        ];
        const content = [...cameFromLines(input.visit), ...lines].join("\n");
        const sent = await notifyOwner({
          title: `Pre-Arrangement Enquiry from ${input.name}  -  ${input.serviceType}`,
          content,
        });
        const forwarded = await forwardToEngine({
          name: input.name,
          phone: input.phone,
          email: input.email || undefined,
          topic: "Pre-arrangement",
          message: content,
          pageUrl: "https://willowtreefunerals.com.au/pre-arrange",
          visit: input.visit,
        });
        if (!forwarded) {
          await sendFormEmail({
            subject: `Pre-Arrangement Enquiry from ${input.name}  -  ${input.serviceType}`,
            body: content,
            replyTo: input.email || undefined,
          });
        }
        return { success: true, notified: sent };
      }),

    // Full multi-step pre-arrangement form (from PreArrange.tsx)
    preArrange: publicProcedure
      .input(
        z.object({
          firstName: z.string().min(1),
          lastName: z.string().min(1),
          dateOfBirth: z.string().optional(),
          phone: z.string().min(6),
          email: z.string().email().optional().or(z.literal("")),
          address: z.string().optional(),
          serviceType: z.string().optional(),
          disposition: z.string().optional(),
          venue: z.string().optional(),
          specialRequests: z.string().optional(),
          religiousPreferences: z.string().optional(),
          musicPreferences: z.string().optional(),
          readingPreferences: z.string().optional(),
          howDidYouHear: z.string().optional(),
          visit: visitSchema,
        })
      )
      .mutation(async ({ input }) => {
        const lines = [
          `PRE-ARRANGEMENT REQUEST (Full Form)`,
          ``,
          `=== Personal Details ===`,
          `Name: ${input.firstName} ${input.lastName}`,
          `Date of Birth: ${input.dateOfBirth || "Not provided"}`,
          `Phone: ${input.phone}`,
          `Email: ${input.email || "Not provided"}`,
          `Address: ${input.address || "Not provided"}`,
          ``,
          `=== Service Preferences ===`,
          `Service Type: ${input.serviceType || "Not specified"}`,
          `Burial/Cremation: ${input.disposition || "Not specified"}`,
          `Venue: ${input.venue || "Not specified"}`,
          `How Did You Hear: ${input.howDidYouHear || "Not specified"}`,
          ``,
          `=== Final Wishes ===`,
          `Religious Preferences: ${input.religiousPreferences || "None specified"}`,
          `Music Preferences: ${input.musicPreferences || "None specified"}`,
          `Reading Preferences: ${input.readingPreferences || "None specified"}`,
          `Special Requests: ${input.specialRequests || "None specified"}`,
          ``,
          `---`,
          `Submitted via willowtreefunerals.com.au/pre-arrange (full form)`,
          `Reply to: director@willowtreefunerals.com.au | 02 8776 1667`,
        ];
        const content = [...cameFromLines(input.visit), ...lines].join("\n");
        const sent = await notifyOwner({
          title: `Pre-Arrangement Request from ${input.firstName} ${input.lastName}  -  ${input.phone}`,
          content,
        });
        const forwarded = await forwardToEngine({
          name: `${input.firstName} ${input.lastName}`,
          phone: input.phone,
          email: input.email || undefined,
          topic: "Pre-arrangement (full form)",
          message: content,
          pageUrl: "https://willowtreefunerals.com.au/pre-arrange",
          visit: input.visit,
        });
        if (!forwarded) {
          await sendFormEmail({
            subject: `Pre-Arrangement Request from ${input.firstName} ${input.lastName}  -  ${input.phone}`,
            body: content,
            replyTo: input.email || undefined,
          });
        }
        return { success: true, notified: sent };
      }),
  }),
  // ── Flower enquiry form ────────────────────────────────────────────────────
  flowers: router({
    submitEnquiry: publicProcedure
      .input(
        z.object({
          // Arrangement details
          arrangementType: z.string().min(1, "Please select an arrangement type"),
          customArrangement: z.string().optional(),
          // Delivery details
          deliveryAddress: z.string().min(5, "Delivery address is required"),
          deliverySuburb: z.string().min(1, "Suburb is required"),
          serviceDate: z.string().min(1, "Service date is required"),
          serviceTime: z.string().optional(),
          // Contact details
          name: z.string().min(1, "Name is required"),
          phone: z.string().min(6, "Phone number is required"),
          email: z.string().email().optional().or(z.literal("")),
          // Additional
          additionalNotes: z.string().optional(),
          visit: visitSchema,
        })
      )
      .mutation(async ({ input }) => {
        const lines = [
          `FLOWER ENQUIRY`,
          ``,
          `=== Arrangement ===`,
          `Type: ${input.arrangementType}`,
          input.customArrangement ? `Custom Request: ${input.customArrangement}` : null,
          ``,
          `=== Delivery Details ===`,
          `Address: ${input.deliveryAddress}`,
          `Suburb: ${input.deliverySuburb}`,
          `Service Date: ${input.serviceDate}`,
          `Service Time: ${input.serviceTime || "Not specified"}`,
          ``,
          `=== Contact Details ===`,
          `Name: ${input.name}`,
          `Phone: ${input.phone}`,
          `Email: ${input.email || "Not provided"}`,
          ``,
          input.additionalNotes ? `Additional Notes:\n${input.additionalNotes}` : null,
          ``,
          `---`,
          `Submitted via willowtreefunerals.com.au/order-flowers`,
          `Reply to: director@willowtreefunerals.com.au | 02 8776 1667`,
        ].filter((l): l is string => l !== null);
        const content = [...cameFromLines(input.visit), ...lines].join("\n");
        const sent = await notifyOwner({
          title: `Flower Enquiry from ${input.name}  -  ${input.arrangementType}  -  ${input.serviceDate}`,
          content,
        });
        const forwarded = await forwardToEngine({
          name: input.name,
          phone: input.phone,
          email: input.email || undefined,
          topic: "Flower order",
          message: content,
          pageUrl: "https://willowtreefunerals.com.au/order-flowers",
          visit: input.visit,
        });
        if (!forwarded) {
          await sendFormEmail({
            subject: `Flower Enquiry from ${input.name}  -  ${input.arrangementType}  -  ${input.serviceDate}`,
            body: content,
            replyTo: input.email || undefined,
          });
        }
        return { success: true, notified: sent };
      }),
  }),

  // ── Blog procedures (reads from blog_posts table populated by babylovegrowth.ai webhook) ──
  blog: router({
    getAll: publicProcedure
      .input(
        z.object({
          page: z.number().min(1).default(1),
          limit: z.number().min(1).max(100).default(12),
          tag: z.string().optional(),
          search: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return { posts: [], total: 0, totalPages: 0 };
        const allPosts = await db
          .select()
          .from(blogPosts)
          .where(eq(blogPosts.isPublished, 1))
          .orderBy(desc(blogPosts.publishedAt));
        let filtered = allPosts;
        if (input.tag && input.tag !== "All") {
          filtered = filtered.filter((p) =>
            p.tags.split(",").map((t) => t.trim()).includes(input.tag!)
          );
        }
        if (input.search && input.search.trim()) {
          const q = input.search.toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              p.excerpt.toLowerCase().includes(q) ||
              p.tags.toLowerCase().includes(q)
          );
        }
        const total = filtered.length;
        const totalPages = Math.max(1, Math.ceil(total / input.limit));
        const offset = (input.page - 1) * input.limit;
        const posts = filtered.slice(offset, offset + input.limit);
        return { posts, total, totalPages };
      }),

    getRelated: publicProcedure
      .input(z.object({ slug: z.string(), limit: z.number().min(1).max(6).default(3) }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const [current] = await db
          .select()
          .from(blogPosts)
          .where(and(eq(blogPosts.slug, input.slug), eq(blogPosts.isPublished, 1)))
          .limit(1);
        if (!current) return [];
        const currentTags = current.tags.split(",").map((t) => t.trim()).filter(Boolean);
        const others = await db
          .select()
          .from(blogPosts)
          .where(and(eq(blogPosts.isPublished, 1)))
          .orderBy(desc(blogPosts.publishedAt))
          .limit(20);
        const scored = others
          .filter((p) => p.slug !== input.slug)
          .map((p) => {
            const pTags = p.tags.split(",").map((t) => t.trim()).filter(Boolean);
            const shared = pTags.filter((t) => currentTags.includes(t)).length;
            return { post: p, score: shared };
          })
          .sort((a, b) => b.score - a.score || (b.post.publishedAt > a.post.publishedAt ? 1 : -1))
          .slice(0, input.limit)
          .map((x) => x.post);
        return scored;
      }),

    getLatest: publicProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(12).default(6),
          tag: z.string().optional(),
        }).optional()
      )
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const posts = await db
          .select()
          .from(blogPosts)
          .where(eq(blogPosts.isPublished, 1))
          .orderBy(desc(blogPosts.publishedAt))
          .limit(input?.limit ?? 6);
        if (input?.tag && input.tag !== "All") {
          return posts.filter((p) =>
            p.tags.split(",").map((t) => t.trim()).includes(input.tag!)
          );
        }
        return posts;
      }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return null;
        const [post] = await db
          .select()
          .from(blogPosts)
          .where(
            and(
              eq(blogPosts.slug, input.slug),
              eq(blogPosts.isPublished, 1)
            )
          )
          .limit(1);
        return post ?? null;
      }),

    getAllTags: publicProcedure.query(async () => {
      const db = await getDb();
      if (!db) return [];
      const posts = await db
        .select({ tags: blogPosts.tags })
        .from(blogPosts)
        .where(eq(blogPosts.isPublished, 1));
      const tagSet = new Set<string>();
      posts.forEach((p) =>
        p.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
          .forEach((t) => tagSet.add(t))
      );
      return Array.from(tagSet).sort();
    }),
  }),
});
export type AppRouter = typeof appRouter;
