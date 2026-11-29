import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type QuestionSeed = {
  text: string;
  choices: string[];
  correctIndex: number;
};

type LanguageSeed = {
  readingContent?: string;
  videos?: { label: string; url: string }[];
  questions: QuestionSeed[];
};

async function upsertModule(
  title: string,
  category: string,
  en: LanguageSeed,
  es: LanguageSeed
) {
  const existing = await prisma.trainingModule.findFirst({ where: { title } });
  if (existing) {
    console.log(`Skipping "${title}" — already exists.`);
    return;
  }

  function languageCreate(lang: LanguageSeed) {
    return {
      readingContent: lang.readingContent ?? null,
      videos: {
        create: (lang.videos ?? []).map((v, order) => ({ ...v, order })),
      },
      questions: {
        create: lang.questions.map((q, order) => ({
          text: q.text,
          choices: JSON.stringify(q.choices),
          correctIndex: q.correctIndex,
          order,
        })),
      },
    };
  }

  await prisma.trainingModule.create({
    data: {
      title,
      category,
      content: {
        create: [
          { language: "EN", ...languageCreate(en) },
          { language: "ES", ...languageCreate(es) },
        ],
      },
    },
  });
  console.log(`Created module "${title}" (${category}).`);
}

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

  await upsertModule(
    "Who We Are",
    "Onboarding",
    {
      readingContent: `Rachel's Kitchen was founded in 2006, when Debbie Roxarzade opened the first location in Las Vegas — a quaint café serving fresh, high quality, great tasting food with a gourmet touch at affordable prices.

Debbie named the restaurant after her daughter, Rachel. Before Las Vegas, she built her reputation in the culinary circles of Beverly Hills and Los Angeles, including her restaurant Debbie's Bistro, once named one of LA's Best New Restaurants.

Seven years after that first café, Rachel's Kitchen grew to eight locations across the Las Vegas Valley, including a spot inside McCarran International Airport, introducing nearly 50 million travelers a year to the brand.

Giving back is part of who we are. Through Friends of Rachel's, we support charities across the communities we serve — including Catholic Charities, Vegas Strong, the Leukemia & Lymphoma Society, Communities in Schools, the UNLV Rebel Athletic Fund, Friends for Life Humane Society, the American Lung Association, the Colon Cancer Coalition, the National MS Society, CASA, the American Heart Association, and Foundation Fighting Blindness.

Rachel's Kitchen keeps growing: Rachel's Kitchen Express, our new drive-through concept, opened December 1, 2023. And our first Texas location is under construction in Frisco, set to open June 2024.`,
      questions: [
        {
          text: "What year did Debbie Roxarzade open the first Rachel's Kitchen?",
          choices: ["1998", "2006", "2013", "2020"],
          correctIndex: 1,
        },
        {
          text: "Who is Rachel's Kitchen named after?",
          choices: [
            "The founder's business partner",
            "The founder's daughter",
            "The first customer",
            "A neighborhood in Las Vegas",
          ],
          correctIndex: 1,
        },
        {
          text: "Where did the first Rachel's Kitchen open?",
          choices: ["Los Angeles", "Beverly Hills", "Las Vegas", "Frisco, Texas"],
          correctIndex: 2,
        },
        {
          text: "What's the name of Rachel's Kitchen's charitable giving program?",
          choices: [
            "Kitchen Cares",
            "Friends of Rachel's",
            "Vegas Gives Back",
            "The Rachel Fund",
          ],
          correctIndex: 1,
        },
        {
          text: "What new dining concept launched on December 1, 2023?",
          choices: [
            "Rachel's Kitchen Catering",
            "Rachel's Kitchen Express (drive-through)",
            "Rachel's Kitchen Delivery",
            "Rachel's Kitchen To-Go Kiosks",
          ],
          correctIndex: 1,
        },
        {
          text: "Where is Rachel's Kitchen's first Texas location?",
          choices: ["Austin", "Dallas", "Frisco", "Houston"],
          correctIndex: 2,
        },
      ],
    },
    {
      readingContent: `Rachel's Kitchen fue fundada en 2006, cuando Debbie Roxarzade abrió el primer local en Las Vegas, un acogedor café que servía comida fresca, de alta calidad y con un toque gourmet a precios accesibles.

Debbie nombró el restaurante en honor a su hija, Rachel. Antes de Las Vegas, se labró su reputación en los círculos culinarios de Beverly Hills y Los Ángeles, incluyendo su restaurante Debbie's Bistro, una vez nombrado uno de los mejores restaurantes nuevos de Los Ángeles.

Siete años después de ese primer café, Rachel's Kitchen creció a ocho locales en todo el Valle de Las Vegas, incluyendo uno dentro del Aeropuerto Internacional McCarran, dando a conocer la marca a casi 50 millones de viajeros al año.

Retribuir es parte de quiénes somos. A través de Friends of Rachel's, apoyamos obras de caridad en las comunidades a las que servimos, incluyendo Catholic Charities, Vegas Strong, la Sociedad de Leucemia y Linfoma, Communities in Schools, el Fondo Atlético Rebel de UNLV, Friends for Life Humane Society, la Asociación Americana del Pulmón, la Coalición contra el Cáncer de Colon, la Sociedad Nacional de Esclerosis Múltiple, CASA, la Asociación Americana del Corazón y Foundation Fighting Blindness.

Rachel's Kitchen sigue creciendo: Rachel's Kitchen Express, nuestro nuevo concepto de autoservicio (drive-through), abrió el 1 de diciembre de 2023. Y nuestro primer local en Texas está en construcción en Frisco, con apertura prevista para junio de 2024.`,
      questions: [
        {
          text: "¿En qué año abrió Debbie Roxarzade el primer Rachel's Kitchen?",
          choices: ["1998", "2006", "2013", "2020"],
          correctIndex: 1,
        },
        {
          text: "¿En honor a quién lleva el nombre Rachel's Kitchen?",
          choices: [
            "La socia de negocios de la fundadora",
            "La hija de la fundadora",
            "El primer cliente",
            "Un vecindario de Las Vegas",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Dónde abrió el primer Rachel's Kitchen?",
          choices: ["Los Ángeles", "Beverly Hills", "Las Vegas", "Frisco, Texas"],
          correctIndex: 2,
        },
        {
          text: "¿Cómo se llama el programa de caridad de Rachel's Kitchen?",
          choices: [
            "Kitchen Cares",
            "Friends of Rachel's",
            "Vegas Gives Back",
            "The Rachel Fund",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué nuevo concepto de restaurante se lanzó el 1 de diciembre de 2023?",
          choices: [
            "Rachel's Kitchen Catering",
            "Rachel's Kitchen Express (autoservicio)",
            "Rachel's Kitchen Delivery",
            "Kioscos para llevar de Rachel's Kitchen",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Dónde está la primera ubicación de Rachel's Kitchen en Texas?",
          choices: ["Austin", "Dallas", "Frisco", "Houston"],
          correctIndex: 2,
        },
      ],
    }
  );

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
