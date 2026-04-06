import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 10);

  const users = [
    {
      email: "alice@company.internal",
      name: "Alice Chen",
      isAdmin: false,
      avatarUrl: null as string | null,
    },
    {
      email: "bob@company.internal",
      name: "Bob Martinez",
      isAdmin: false,
      avatarUrl: null,
    },
    {
      email: "carol@company.internal",
      name: "Carol Nguyen",
      isAdmin: false,
      avatarUrl: null,
    },
    {
      email: "admin@company.internal",
      name: "Dana Admin",
      isAdmin: true,
      avatarUrl: null,
    },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, isAdmin: u.isAdmin, passwordHash: password },
      create: {
        email: u.email,
        name: u.name,
        isAdmin: u.isAdmin,
        passwordHash: password,
        avatarUrl: u.avatarUrl,
      },
    });
  }

  const alice = await prisma.user.findUniqueOrThrow({
    where: { email: "alice@company.internal" },
  });
  const bob = await prisma.user.findUniqueOrThrow({
    where: { email: "bob@company.internal" },
  });

  const existing = await prisma.kudos.count();
  if (existing === 0) {
    await prisma.kudos.create({
      data: {
        fromUserId: bob.id,
        toUserId: alice.id,
        message: "Thanks for the thorough code review on the billing flow.",
      },
    });
  }

  console.log("Seed complete. Log in with any user / password123 (admin: admin@company.internal)");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
