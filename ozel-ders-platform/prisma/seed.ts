import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.coach.upsert({
    where: { email: "egitmen@demo.local" },
    update: {},
    create: {
      email: "egitmen@demo.local",
      name: "Demo Eğitmen",
      phone: "+905551112233",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
