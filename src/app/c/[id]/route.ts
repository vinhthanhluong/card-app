import { getCoupleCardSlugById } from "@/lib/wp";

/** Link QR: /c/<id> → 301 sang /couple-card/<slug> (giống custom_qr_redirect trong functions.php) */
export async function GET(request: Request, { params }: RouteContext<"/c/[id]">) {
  const { id } = await params;
  const slug = await getCoupleCardSlugById(id);

  if (!slug) {
    return new Response("Not found", { status: 404 });
  }
  return Response.redirect(new URL(`/couple-card/${slug}`, request.url), 301);
}
