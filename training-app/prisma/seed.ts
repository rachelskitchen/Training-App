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

  await upsertModule(
    "Food Safety Guide",
    "Onboarding",
    {
      readingContent: `Hand Washing: Wash your hands at the beginning of every shift, between position changes, after any cleaning, and as often as necessary to avoid cross-contaminating food. Rub vigorously with soap and hot water for at least 20 seconds, then dry with a clean paper towel — use that same towel to turn off the faucet if needed.

Uniforms: Hair should be properly restrained or tied back, away from your face and neck. Clothes should be neat and clean. Jewelry is limited — no bracelets, long necklaces, dangling earrings, or large rings; only plain band rings are permitted. Nails must be kept short and clean, and any exposed cuts or scrapes must be bandaged and covered with a finger cot or glove.

Illness: As a food handler, you're responsible for protecting guests from foodborne illness. Tell your employer right away if you have vomiting, diarrhea, a sore throat with fever, jaundice, or an infected wound on your hands or arms.

Proper Temperatures: Soup warmers must stay at 135°F or above at all times. Refrigeration must stay at 41°F or below. Freezers must stay between 0°F and -10°F. Anything in between is the "danger zone" where bacteria grow and multiply.

Cross-Contamination: Keep chemicals away from any food surface. Food contact surfaces, cutting boards, and utensils must be properly maintained and sanitized — use color-coded cutting boards. Raw foods must always be kept away from cooked foods, with separate cutting boards and utensils for each. Never touch ready-to-eat food with bare hands — use gloves or utensils.

Cleaning and Sanitization: Wipe food surfaces with a clean, sanitized rag, and keep rags in their designated containers between uses. Three-compartment sink and sanitizer buckets must read 200 PPM for sanitizer (100–200 for chlorine solution) on a test strip. Solution must be fresh at opening and changed every 4 hours. All chemicals must be clearly labeled and stored away from any food contact surfaces.

Food Storage: Dry and canned foods must be kept in a dry, well-ventilated area, at least 6 inches off the ground. Everything in the walk-in and freezer must also be kept at least 6 inches off the ground. Raw meats, poultry, fish, and eggs must always be stored below and away from all other foods.

F.I.F.O.: Follow the "First In, First Out" rule for every product — newest stock goes in the back, oldest stock stays in front to be used first.`,
      questions: [
        {
          text: "How long should you wash your hands for?",
          choices: ["5 seconds", "10 seconds", "20 seconds", "60 seconds"],
          correctIndex: 2,
        },
        {
          text: "Which of these is allowed under the uniform policy?",
          choices: [
            "Dangling earrings",
            "A plain band ring",
            "Long necklaces",
            "Bracelets",
          ],
          correctIndex: 1,
        },
        {
          text: "Which symptom must you report to your employer before working?",
          choices: ["A headache", "Vomiting", "Being tired", "A minor bruise"],
          correctIndex: 1,
        },
        {
          text: "What's the maximum safe temperature for refrigeration?",
          choices: ["32°F", "41°F", "50°F", "70°F"],
          correctIndex: 1,
        },
        {
          text: "How should you handle ready-to-eat foods?",
          choices: [
            "Bare hands are fine if you washed them",
            "Never with bare hands — use gloves or utensils",
            "Only after putting on jewelry",
            "It doesn't matter",
          ],
          correctIndex: 1,
        },
        {
          text: "What PPM should a sanitizer bucket read on a test strip?",
          choices: ["50 PPM", "100 PPM", "200 PPM", "500 PPM"],
          correctIndex: 2,
        },
        {
          text: "How far off the ground must food be stored in the walk-in or freezer?",
          choices: ["2 inches", "4 inches", "6 inches", "12 inches"],
          correctIndex: 2,
        },
        {
          text: "What does F.I.F.O. mean for stocking shelves?",
          choices: [
            "First In, First Out — newest in the back, oldest in front",
            "Fresh Items, Fast Out — sell perishables first",
            "Food Inventory, Fast Ordering",
            "First In, Forgotten Out",
          ],
          correctIndex: 0,
        },
      ],
    },
    {
      readingContent: `Lavado de manos: Lávate las manos al comienzo de cada turno, entre cambios de posición, después de cualquier limpieza y con la frecuencia necesaria para evitar la contaminación cruzada de los alimentos. Frótate vigorosamente con jabón y agua caliente durante al menos 20 segundos, luego sécate con una toalla de papel limpia — usa esa misma toalla para cerrar el grifo si es necesario.

Uniformes: El cabello debe estar bien sujeto o recogido, lejos de la cara y el cuello. La ropa debe estar limpia y ordenada. Las joyas son limitadas: no se permiten pulseras, collares largos, aretes colgantes ni anillos grandes; solo se permiten anillos de banda lisos. Las uñas deben mantenerse cortas y limpias, y cualquier corte o raspón expuesto debe estar vendado y cubierto con un dedil o guante.

Enfermedad: Como manipulador de alimentos, eres responsable de proteger a los clientes de enfermedades transmitidas por alimentos. Avisa a tu empleador de inmediato si tienes vómito, diarrea, dolor de garganta con fiebre, ictericia, o una herida infectada en las manos o brazos.

Temperaturas adecuadas: Los calentadores de sopa deben mantenerse a 135°F o más en todo momento. La refrigeración debe mantenerse a 41°F o menos. Los congeladores deben mantenerse entre 0°F y -10°F. Cualquier temperatura intermedia es la "zona de peligro" donde las bacterias crecen y se multiplican.

Contaminación cruzada: Mantén los químicos alejados de cualquier superficie de alimentos. Las superficies en contacto con alimentos, tablas de cortar y utensilios deben mantenerse y sanitizarse correctamente — usa tablas de cortar codificadas por color. Los alimentos crudos siempre deben mantenerse alejados de los alimentos cocidos, con tablas de cortar y utensilios separados para cada uno. Nunca toques alimentos listos para comer con las manos desnudas — usa guantes o utensilios.

Limpieza y sanitización: Limpia las superficies de alimentos con un paño limpio y sanitizado, y guarda los paños en sus contenedores designados entre usos. El fregadero de tres compartimentos y los baldes de sanitizante deben marcar 200 PPM de sanitizante (100–200 para solución de cloro) en una tira de prueba. La solución debe estar fresca al abrir y cambiarse cada 4 horas. Todos los químicos deben estar claramente etiquetados y almacenados lejos de cualquier superficie de contacto con alimentos.

Almacenamiento de alimentos: Los alimentos secos y enlatados deben mantenerse en un área seca y bien ventilada, al menos 6 pulgadas del suelo. Todo lo que esté en el walk-in y el congelador también debe mantenerse al menos 6 pulgadas del suelo. Las carnes crudas, aves, pescado y huevos siempre deben almacenarse debajo y lejos de los demás alimentos.

F.I.F.O.: Sigue la regla de "Primero en Entrar, Primero en Salir" para cada producto: el inventario más nuevo va atrás, y el más antiguo se queda al frente para usarse primero.`,
      questions: [
        {
          text: "¿Durante cuánto tiempo debes lavarte las manos?",
          choices: ["5 segundos", "10 segundos", "20 segundos", "60 segundos"],
          correctIndex: 2,
        },
        {
          text: "¿Cuál de estas joyas está permitida según la política de uniformes?",
          choices: [
            "Aretes colgantes",
            "Un anillo de banda liso",
            "Collares largos",
            "Pulseras",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué síntoma debes reportar a tu empleador antes de trabajar?",
          choices: ["Un dolor de cabeza", "Vómito", "Cansancio", "Un moretón menor"],
          correctIndex: 1,
        },
        {
          text: "¿Cuál es la temperatura máxima segura para la refrigeración?",
          choices: ["32°F", "41°F", "50°F", "70°F"],
          correctIndex: 1,
        },
        {
          text: "¿Cómo debes manejar los alimentos listos para comer?",
          choices: [
            "Con las manos desnudas está bien si te las lavaste",
            "Nunca con las manos desnudas: usa guantes o utensilios",
            "Solo después de ponerte joyas",
            "No importa",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué PPM debe marcar un balde de sanitizante en una tira de prueba?",
          choices: ["50 PPM", "100 PPM", "200 PPM", "500 PPM"],
          correctIndex: 2,
        },
        {
          text: "¿A qué distancia del suelo debe almacenarse la comida en el walk-in o congelador?",
          choices: ["2 pulgadas", "4 pulgadas", "6 pulgadas", "12 pulgadas"],
          correctIndex: 2,
        },
        {
          text: "¿Qué significa F.I.F.O. para surtir los estantes?",
          choices: [
            "Primero en Entrar, Primero en Salir — lo nuevo atrás, lo viejo al frente",
            "Artículos Frescos, Salida Rápida — vender perecederos primero",
            "Inventario de Alimentos, Pedido Rápido",
            "Primero en Entrar, Olvidado al Salir",
          ],
          correctIndex: 0,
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
