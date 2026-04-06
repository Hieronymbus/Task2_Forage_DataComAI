import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, context: RouteContext) {
  const me = await getCurrentUser();
  if (!me) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!me.isAdmin) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;

  const existing = await prisma.kudos.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.hiddenAt) {
    return Response.json({ ok: true, id: existing.id, already_hidden: true });
  }

  await prisma.kudos.update({
    where: { id },
    data: {
      hiddenAt: new Date(),
      hiddenByUserId: me.id,
    },
  });

  return Response.json({ ok: true, id });
}
