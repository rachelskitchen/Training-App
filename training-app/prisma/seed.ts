import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const [downtown, uptown] = await Promise.all([
    prisma.restaurant.upsert({
      where: { id: "restaurant-downtown" },
      update: {},
      create: { id: "restaurant-downtown", name: "Downtown" },
    }),
    prisma.restaurant.upsert({
      where: { id: "restaurant-uptown" },
      update: {},
      create: { id: "restaurant-uptown", name: "Uptown" },
    }),
  ]);

  await prisma.employee.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Head Office Admin",
      email: "admin@example.com",
      pinHash: await bcrypt.hash("123456", 10),
      role: "ADMIN",
      restaurantId: downtown.id,
    },
  });

  await prisma.employee.upsert({
    where: { email: "sam@example.com" },
    update: {},
    create: {
      name: "Sam (sample employee)",
      email: "sam@example.com",
      pinHash: await bcrypt.hash("1234", 10),
      role: "EMPLOYEE",
      restaurantId: downtown.id,
    },
  });

  await prisma.employee.upsert({
    where: { email: "jamie@example.com" },
    update: {},
    create: {
      name: "Jamie (sample employee)",
      email: "jamie@example.com",
      pinHash: await bcrypt.hash("1234", 10),
      role: "EMPLOYEE",
      restaurantId: uptown.id,
    },
  });

  const existingModule = await prisma.trainingModule.findFirst({
    where: { title: "Food Safety Basics" },
  });

  if (!existingModule) {
    await prisma.trainingModule.create({
      data: {
        title: "Food Safety Basics",
        content: {
          create: [
            {
              language: "EN",
              videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
              questions: {
                create: [
                  {
                    order: 0,
                    text: "What's the safe minimum temperature for cooked chicken?",
                    choices: JSON.stringify(["145°F", "165°F", "120°F", "100°F"]),
                    correctIndex: 1,
                  },
                  {
                    order: 1,
                    text: "How often should you wash your hands during a shift?",
                    choices: JSON.stringify([
                      "Once at the start",
                      "Only after the restroom",
                      "Regularly, including after handling raw food",
                      "Never, gloves are enough",
                    ]),
                    correctIndex: 2,
                  },
                ],
              },
            },
            {
              language: "ES",
              videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
              questions: {
                create: [
                  {
                    order: 0,
                    text: "¿Cuál es la temperatura mínima segura para el pollo cocido?",
                    choices: JSON.stringify(["145°F", "165°F", "120°F", "100°F"]),
                    correctIndex: 1,
                  },
                  {
                    order: 1,
                    text: "¿Con qué frecuencia debes lavarte las manos durante un turno?",
                    choices: JSON.stringify([
                      "Solo al empezar",
                      "Solo después del baño",
                      "Regularmente, incluso después de tocar comida cruda",
                      "Nunca, los guantes son suficientes",
                    ]),
                    correctIndex: 2,
                  },
                ],
              },
            },
          ],
        },
      },
    });
  }

  console.log("Seed complete.");
  console.log("Admin login: admin@example.com / PIN 123456");
  console.log("Employee logins: sam@example.com / 1234, jamie@example.com / 1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
