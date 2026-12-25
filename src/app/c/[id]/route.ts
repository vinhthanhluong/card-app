import { getCardRefById } from "@/cards/shared/wp";
import { cardPath, isCardType } from "@/cards/registry";

/** Link QR: /c/<id> → 301 sang /<loại thiệp>/<slug> (vd /love/long1) */
export async function GET(request: Request, { params }: RouteContext<"/c/[id]">) {
  const { id } = await params;
  const ref = await getCardRefById(id);

  if (!ref || !isCardType(ref.type)) {
    return new Response("Not found", { status: 404 });
  }
  return Response.redirect(new URL(cardPath(ref.type, ref.slug), request.url), 301);
}
