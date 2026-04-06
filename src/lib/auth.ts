import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { sessionOptions, type SessionData } from "./session";

export async function getSession() {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
  return session;
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session.userId) return null;
  const user = await prisma.user.findFirst({
    where: { id: session.userId, active: true },
    select: {
      id: true,
      email: true,
      name: true,
      isAdmin: true,
      avatarUrl: true,
    },
  });
  return user;
}
