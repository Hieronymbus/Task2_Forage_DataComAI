import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  const me = await getCurrentUser();
  if (!me) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!me.isAdmin) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;

  const existing = await prisma.kudos.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.deletedAt) {
    return Response.json({ ok: true, id: existing.id, already_deleted: true });
  }

  await prisma.kudos.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      deletedByUserId: me.id,
    },
  });

  return Response.json({ ok: true, id });
}
