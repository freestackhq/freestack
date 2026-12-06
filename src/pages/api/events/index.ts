import type { APIRoute } from "astro";
import { snapshot } from "../../../lib/fresh/catalog";
import { json, options } from "../../../lib/http";

export const prerender = false;

export const OPTIONS: APIRoute = () => options();

/** Events endpoint for partnerships. */
export const GET: APIRoute = async ({ url }) => {
  const snap = snapshot();
  const status = url.searchParams.get("status");
  const category = url.searchParams.get("category");
  const audience = url.searchParams.get("audience");
  const limit = Number(url.searchParams.get("limit")) || 20;

  let events = snap.events || [];

  if (status) {
    events = events.filter((e) => e.status === status);
  }
  if (category) {
    events = events.filter((e) => e.category === category);
  }
  if (audience) {
    events = events.filter((e) => e.audience === audience);
  }

  // Sort by order, then by date_start
  events = events.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.date_start.localeCompare(b.date_start);
  });

  const count = events.length;
  if (limit > 0) events = events.slice(0, limit);

  return json({
    ok: true,
    events,
    count,
  });
};
