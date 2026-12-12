import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { loadBookedSlots, loadPost, loadPosts, loadSite, loadTestimonials } from "./public.server";

export const getSite = createServerFn({ method: "GET" }).handler(async () => loadSite());

export const getHomeData = createServerFn({ method: "GET" }).handler(async () => {
  const [testimonials, posts] = await Promise.all([loadTestimonials(), loadPosts(3)]);
  return { testimonials, posts };
});

export const listTestimonials = createServerFn({ method: "GET" }).handler(async () =>
  loadTestimonials(),
);
export const listPosts = createServerFn({ method: "GET" }).handler(async () => loadPosts(100));

export const getPost = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => (await loadPost(data.slug)) ?? null);

export const getBookedSlots = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).parse(d))
  .handler(async ({ data }) => loadBookedSlots(data.day));
