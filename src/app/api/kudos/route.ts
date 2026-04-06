import { getCurrentUser } from "@/lib/auth";
import { createKudosSchema } from "@/lib/kudos-validation";
import { prisma } from "@/lib/prisma";

const DEFAULT_LIMIT = 30;

function userDto(u: {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatar_url: u.avatarUrl,
  };
}

export async function GET(request: Request) {
  const me = await getCurrentUser();
  if (!me) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const limit = Math.min(
    Math.max(Number(searchParams.get("limit") ?? DEFAULT_LIMIT), 1),
    100
  );

  const rows = await prisma.kudos.findMany({
    where: {
      hiddenAt: null,
      deletedAt: null,
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      fromUser: { select: { id: true, name: true, email: true, avatarUrl: true } },
      toUser: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
  });

  return Response.json({
    items: rows.map((k) => ({
      id: k.id,
      from_user: userDto(k.fromUser),
      to_user: userDto(k.toUser),
      message: k.message,
      created_at: k.createdAt.toISOString(),
    })),
    next_cursor: null as string | null,
  });
}

export async function POST(request: Request) {
  const me = await getCurrentUser();
  if (!me) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createKudosSchema.safeParse(json);
  if (!parsed.success) {
    const msg = parsed.error.flatten().fieldErrors;
    const first =
      Object.values(msg).flat()[0] ?? parsed.error.issues[0]?.message ?? "Validation failed";
    return Response.json({ error: first }, { status: 400 });
  }

  const { to_user_id, message } = parsed.data;

  if (to_user_id === me.id) {
    return Response.json({ error: "You cannot send kudos to yourself" }, { status: 400 });
  }

  const recipient = await prisma.user.findFirst({
    where: { id: to_user_id, active: true },
  });
  if (!recipient) {
    return Response.json({ error: "Recipient not found" }, { status: 404 });
  }

  const kudos = await prisma.kudos.create({
    data: {
      fromUserId: me.id,
      toUserId: to_user_id,
      message,
    },
    include: {
      fromUser: { select: { id: true, name: true, email: true, avatarUrl: true } },
      toUser: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
  });

  return Response.json({
    id: kudos.id,
    from_user: userDto(kudos.fromUser),
    to_user: userDto(kudos.toUser),
    message: kudos.message,
    created_at: kudos.createdAt.toISOString(),
  });
}
