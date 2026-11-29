import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const [trails, centennial] = await Promise.all([
    prisma.restaurant.upsert({
      where: { id: "restaurant-trails" },
      update: { name: "Trails" },
      create: { id: "restaurant-trails", name: "Trails" },
    }),
    prisma.restaurant.upsert({
      where: { id: "restaurant-centennial" },
      update: { name: "Centennial" },
      create: { id: "restaurant-centennial", name: "Centennial" },
    }),
  ]);

  await prisma.employee.upsert({
    where: { email: "kentasaki@rachelskitchen.com" },
    update: {
      name: "Kent Asaki",
      pinHash: await bcrypt.hash("7698", 10),
      role: "ADMIN",
      restaurantId: trails.id,
    },
    create: {
      name: "Kent Asaki",
      email: "kentasaki@rachelskitchen.com",
      pinHash: await bcrypt.hash("7698", 10),
      role: "ADMIN",
      restaurantId: trails.id,
    },
  });

  console.log("Seed complete.");
  console.log("Restaurants: Trails, Centennial");
  console.log("Admin login: kentasaki@rachelskitchen.com / PIN 7698");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
