import type { APIRoute } from "astro";
import { snapshot } from "../../../../lib/fresh/catalog";
import { json, options } from "../../../../lib/http";

export const prerender = false;

export const OPTIONS: APIRoute = () => options();

/** Single event endpoint. */
export const GET: APIRoute = async ({ params }) => {
  const snap = snapshot();
  const event = snap.events?.find((e) => e.id === params.id);

  if (!event) {
    return json({ ok: false, error: "Event not found" }, { status: 404 });
  }

  return json({
    ok: true,
    event,
  });
};
