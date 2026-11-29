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
      readingContent: `Welcome to Rachel's Kitchen — here's who we are, where we came from, and what we stand for.

The first Rachel's Kitchen was opened in Las Vegas in 2006. Rachel's Kitchen fulfills a niche segment in the restaurant space, transforming fast casual into fresh casual by focusing on wholesome food, with fresh ingredients, often locally sourced. Most establishments only have a passing interest in food quality and focus instead on table turnover and their bottom lines. Rachel's Kitchen is here to redefine what it means to be a local restaurant, including not just serving food but also serving the community, and it's never looked or tasted better.

We may be Nevada-based now, but our roots stretch all the way across the majestic California desert to the lap of luxury and taste: Beverly Hills. It's here that Rachel's Kitchen founder, Debbie Roxarzade first made a name for herself in the culinary circles of the star-studded City of Angels, creating a number of celebrated restaurant concepts including Debbie's Bistro — once recognized as one of LA's Big 10 Best New Restaurants by Los Angeles magazine.

At Rachel's Kitchen, we are dedicated to supporting charitable efforts in the communities we serve. When Debbie opened the doors of her first Rachel's Kitchen, her goal was to serve fresh, high quality and great tasting food at affordable prices. If you've ever eaten at one of our locations, you know that she's succeeded! What you may not know is that Rachel's Kitchen is also dedicated to giving back to the communities they serve through charitable giving at all levels of the company, from the corporate office to the franchise level. Friends of Rachel's is how we give back to our neighbors and our little contribution to making the world a better place, one neighborhood at a time.

Friends of Rachel's Kitchen partners with organizations like Catholic Charities, Vegas Strong, the Leukemia & Lymphoma Society, Communities in Schools, the UNLV Rebel Athletic Fund, Friends for Life Humane Society, the American Lung Association, the Colon Cancer Coalition, Girls on the Run, the National MS Society, the American Heart Association, and Foundation Fighting Blindness.

While the background of Rachel's Kitchen is both important and interesting, the real story is the food. Influenced by the California cuisine she specialized in during her years in Beverly Hills, Debbie developed a chef-driven, inspired menu that is both casual and carefully crafted, using the freshest ingredients available, often locally sourced. The result is a collection of items driven by her desire to create food that she could proudly and confidently serve her daughter Rachel.

December 1st 2023 was the Grand Opening for the drive-through dining concept: Rachel's Kitchen Express, revolutionizing the way we enjoy salads, Grain Bowls and sandwiches on the move. Construction is also underway on our very first Texas location, in Frisco — opening June 2024 at 3620 Star Blvd., Ste. 1200, with plans to expand through franchising within the state.

"After the great success and notoriety of what were ultimately seven restaurants in Los Angeles, I made the decision to relocate to the newest culinary capital of the world, Las Vegas. Named after my daughter, the first Rachel's Kitchen was opened in 2006 — a quaint café featuring delicious and reasonably priced bistro fare, serving fresh, high quality and great tasting food with a gourmet touch at affordable prices. Seventeen years later, that single location has blossomed to eight unique locations around the Las Vegas Valley, including a coveted spot inside McCarran International Airport where nearly 50 million visitors from all over the world are introduced to the Rachel's Kitchen brand every year. If you haven't tried our food yet, please do! We're excited to share our fresh, delicious food with everyone!" — Debbie Roxarzade`,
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
      readingContent: `Bienvenido a Rachel's Kitchen — aquí te contamos quiénes somos, de dónde venimos y qué representamos.

El primer Rachel's Kitchen abrió en Las Vegas en 2006. Rachel's Kitchen llena un segmento único en el espacio de los restaurantes, transformando la comida rápida casual en algo fresco y casual, enfocándose en comida saludable, con ingredientes frescos, a menudo de origen local. La mayoría de los establecimientos solo tienen un interés pasajero en la calidad de la comida y se enfocan en cambio en la rotación de mesas y sus resultados financieros. Rachel's Kitchen está aquí para redefinir lo que significa ser un restaurante local, incluyendo no solo servir comida sino también servir a la comunidad, y nunca se ha visto ni sabido mejor.

Puede que ahora tengamos base en Nevada, pero nuestras raíces se extienden por todo el majestuoso desierto de California hasta el regazo del lujo y el buen gusto: Beverly Hills. Fue ahí donde la fundadora de Rachel's Kitchen, Debbie Roxarzade, se labró un nombre en los círculos culinarios de la estelar Ciudad de los Ángeles, creando varios conceptos de restaurante aclamados, incluyendo Debbie's Bistro — una vez reconocido como uno de los 10 Mejores Restaurantes Nuevos de LA por la revista Los Angeles.

En Rachel's Kitchen, estamos dedicados a apoyar esfuerzos caritativos en las comunidades a las que servimos. Cuando Debbie abrió las puertas de su primer Rachel's Kitchen, su meta era servir comida fresca, de alta calidad y con un toque gourmet a precios accesibles. Si alguna vez ha comido en una de nuestras ubicaciones, sabe que lo ha logrado. Lo que quizás no sepa es que Rachel's Kitchen también está dedicada a retribuir a las comunidades a las que sirve mediante donaciones caritativas en todos los niveles de la empresa, desde la oficina corporativa hasta el nivel de franquicia. Friends of Rachel's es cómo retribuimos a nuestros vecinos y nuestra pequeña contribución para hacer del mundo un lugar mejor, un vecindario a la vez.

Friends of Rachel's Kitchen colabora con organizaciones como Catholic Charities, Vegas Strong, la Sociedad de Leucemia y Linfoma, Communities in Schools, el Fondo Atlético Rebel de UNLV, Friends for Life Humane Society, la Asociación Americana del Pulmón, la Coalición contra el Cáncer de Colon, Girls on the Run, la Sociedad Nacional de Esclerosis Múltiple, la Asociación Americana del Corazón y Foundation Fighting Blindness.

Aunque la historia detrás de Rachel's Kitchen es importante e interesante, la verdadera historia es la comida. Influenciada por la cocina de California en la que se especializó durante sus años en Beverly Hills, Debbie desarrolló un menú creado por un chef, inspirado, que es tanto casual como cuidadosamente elaborado, usando los ingredientes más frescos disponibles, a menudo de origen local. El resultado es una colección de platillos impulsados por su deseo de crear comida que pudiera servir con orgullo y confianza a su hija Rachel.

El 1 de diciembre de 2023 fue la Gran Apertura del concepto de autoservicio: Rachel's Kitchen Express, revolucionando la forma en que disfrutamos ensaladas, Grain Bowls y sándwiches sobre la marcha. También está en construcción nuestra primera ubicación en Texas, en Frisco — con apertura prevista para junio de 2024 en 3620 Star Blvd., Ste. 1200, con planes de expandirse mediante franquicias dentro del estado.

"Después del gran éxito y la notoriedad de lo que llegaron a ser siete restaurantes en Los Ángeles, tomé la decisión de mudarme a la nueva capital culinaria del mundo, Las Vegas. Nombrado en honor a mi hija, el primer Rachel's Kitchen abrió en 2006 — un acogedor café con comida bistro deliciosa y a precios razonables, sirviendo comida fresca, de alta calidad y con un toque gourmet a precios accesibles. Diecisiete años después, ese único local se ha convertido en ocho ubicaciones únicas alrededor del Valle de Las Vegas, incluyendo un codiciado espacio dentro del Aeropuerto Internacional McCarran donde casi 50 millones de visitantes de todo el mundo conocen la marca Rachel's Kitchen cada año. Si todavía no ha probado nuestra comida, ¡hágalo! Estamos emocionados de compartir nuestra comida fresca y deliciosa con todos." — Debbie Roxarzade`,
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
      readingContent: `A quick guide to staying safe and keeping food safe, from hand washing to storage.

Hand Washing: Wash your hands at the beginning of every shift, between position changes, after any cleaning, and as often as necessary to avoid cross-contaminating food. Rub vigorously with soap and hot water for at least 20 seconds, then dry with a clean paper towel — use that same towel to turn off the faucet if needed.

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
      readingContent: `Una guía rápida para mantenerte seguro y mantener la comida segura, desde el lavado de manos hasta el almacenamiento.

Lavado de manos: Lávate las manos al comienzo de cada turno, entre cambios de posición, después de cualquier limpieza y con la frecuencia necesaria para evitar la contaminación cruzada de los alimentos. Frótate vigorosamente con jabón y agua caliente durante al menos 20 segundos, luego sécate con una toalla de papel limpia — usa esa misma toalla para cerrar el grifo si es necesario.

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

  await upsertModule(
    "Guest Service Standards",
    "FOH",
    {
      readingContent: `Welcome to Day One of your training! You'll be learning about guest service, reading tickets, checking orders, proper dialogue with guests, and bagging take-out orders.

Guest Interaction: Welcome every guest with a smile and a friendly greeting, such as "Hello, welcome to Rachel's Kitchen Express." Thank guests for their business as they leave. Address guests as "Sir," "Ma'am," or "Miss" — nicknames or terms of endearment like "lady," "dude," or "honey" are prohibited.

When you know a guest's name, use it at least twice during the interaction (for example, "Hello Mr. Smith, what can I get for you today?" and "Thank you for coming in, Mr. Smith, I hope to see you soon."). Always represent Rachel's Kitchen positively — never discuss management policy or job complaints with a guest.

When a guest asks for directions, such as to the restroom, gesture with an open hand rather than pointing, and use landmarks. Own the guest relationship: let guests know they can come to you with any comments, concerns, or questions, and if you don't know an answer, say you'll find out. Remember you're always "on stage" when on shift — keep a positive attitude, make eye contact, and smile.

Taking Orders: Answer the phone within 3 rings when possible. When taking phone orders, identify your restaurant and your first name using the standard greeting (for example, "Rachel's Kitchen at Express, this is Jennifer, how can I help you?"). Always ask permission before placing a guest on hold. When taking an order, always repeat it back to the guest and double-check everything is correct, and always ask if a take-out guest would like utensils and condiments.

Focus on what you CAN do to satisfy a guest's request — saying "no" without offering an alternative isn't acceptable. Practice suggestive selling: if a guest asks for water, offer a bottle; if they order soda or tea, suggest a large; if they order a smoothie, suggest adding protein.

Delivering Food to Tables: Check items thoroughly against the ticket before delivering. Each entree gets one napkin; fries or sweet potato tots get a side of ketchup; salads and grain bowls get one set of utensils. Let the guest know the name of the item as you set it down, and ask if they need anything else before leaving. Follow up 2-3 minutes after delivering food to check in — waiting too long causes frustration if something's missing.

Bagging Take-Out Orders: Check items thoroughly against the ticket. Ask pick-up guests if they'd like utensils and condiments; online orders should already include them. Orders with fries or sweet potato tots get 3 ketchup packets; salads and grain bowls get 1 set of utensils. Always call out the order name loud and clear, and read the order back to the guest to make sure it goes to the right person.

Lobby Checks: Do lobby checks at least every 30 minutes, including restocking, cleaning drink stations, bussing tables, spot sweeping, and table touches. Clear and clean tables immediately after guests leave, using a clean and properly sanitized towel. Make sure seats are clean and in place, sweep up any trash or crumbs, and always wash your hands after cleaning.`,
      questions: [
        {
          text: "What's the standard greeting when answering the phone for an order?",
          choices: [
            "Just say \"hello\"",
            "Identify your restaurant and your first name (e.g. \"Rachel's Kitchen at Express, this is Jennifer, how can I help you?\")",
            "Ask for a credit card first",
            "Transfer the call to a manager",
          ],
          correctIndex: 1,
        },
        {
          text: "How should you address a guest?",
          choices: [
            "With a nickname like \"dude\" or \"honey\"",
            "As \"Sir\", \"Ma'am\", or \"Miss\"",
            "However they introduce themselves",
            "You shouldn't address them directly",
          ],
          correctIndex: 1,
        },
        {
          text: "When a guest asks for directions to the restroom, what should you do?",
          choices: [
            "Point directly with your finger",
            "Gesture with an open hand and use landmarks",
            "Walk them there personally every time",
            "Tell them to ask someone else",
          ],
          correctIndex: 1,
        },
        {
          text: "How many ketchup packets come with a take-out order of Fries or Sweet Potato Tots?",
          choices: ["1", "2", "3", "5"],
          correctIndex: 2,
        },
        {
          text: "How often should Lobby Checks be done?",
          choices: [
            "Once per shift",
            "Every 30 minutes",
            "Only when a manager asks",
            "Once an hour",
          ],
          correctIndex: 1,
        },
        {
          text: "When delivering food, how soon should you follow up with the table?",
          choices: [
            "Immediately, before they start eating",
            "2-3 minutes after delivering",
            "Only if they flag you down",
            "At the end of the meal",
          ],
          correctIndex: 1,
        },
        {
          text: "If a guest's request can't be met exactly as asked, what should you do?",
          choices: [
            "Say no and move on",
            "Offer an alternative to meet their needs",
            "Ignore the request",
            "Call a manager immediately every time",
          ],
          correctIndex: 1,
        },
        {
          text: "Before placing a phone caller on hold, what should you do?",
          choices: [
            "Nothing, just put them on hold",
            "Ask permission first",
            "Transfer them",
            "Hang up and call back",
          ],
          correctIndex: 1,
        },
      ],
    },
    {
      readingContent: `Bienvenido al Día Uno de tu capacitación. Aprenderás sobre el servicio al cliente, cómo leer tickets, revisar pedidos, el diálogo adecuado con los huéspedes y cómo empacar pedidos para llevar.

Interacción con el huésped: Recibe a cada huésped con una sonrisa y un saludo amigable, como "Hola, bienvenido a Rachel's Kitchen Express". Agradece a los huéspedes por su visita cuando se van. Dirígete a los huéspedes como "Señor", "Señora" o "Señorita" — los apodos o términos cariñosos como "linda", "amigo" o "cariño" están prohibidos.

Cuando conozcas el nombre de un huésped, úsalo al menos dos veces durante la interacción (por ejemplo, "Hola Sr. Smith, ¿qué le puedo traer hoy?" y "Gracias por venir, Sr. Smith, espero verlo pronto."). Representa siempre a Rachel's Kitchen de manera positiva — nunca discutas políticas de la gerencia ni quejas laborales con un huésped.

Cuando un huésped pregunte por direcciones, como el baño, haz un gesto con la mano abierta en lugar de señalar, y usa puntos de referencia. Haz tuya la relación con el huésped: hazle saber que puede acudir a ti con cualquier comentario, inquietud o pregunta, y si no sabes una respuesta, dile que la buscarás. Recuerda que siempre estás "en escena" cuando estás en turno — mantén una actitud positiva, haz contacto visual y sonríe.

Tomar pedidos: Contesta el teléfono dentro de 3 timbres cuando sea posible. Al tomar pedidos por teléfono, identifica tu restaurante y tu primer nombre usando el saludo estándar (por ejemplo, "Rachel's Kitchen en Express, habla Jennifer, ¿en qué puedo ayudarle?"). Siempre pide permiso antes de poner a un huésped en espera. Al tomar un pedido, siempre repítelo al huésped y verifica que todo esté correcto, y siempre pregunta si un huésped de pedido para llevar desea utensilios y condimentos.

Enfócate en lo que SÍ puedes hacer para satisfacer la solicitud de un huésped — decir "no" sin ofrecer una alternativa no es aceptable. Practica la venta sugestiva: si un huésped pide agua, ofrece una botella; si pide soda o té, sugiere uno grande; si pide un smoothie, sugiere agregar proteína.

Entregar comida a las mesas: Revisa los artículos cuidadosamente contra el ticket antes de entregarlos. Cada platillo principal recibe una servilleta; las papas fritas o camote frito reciben una porción de ketchup; las ensaladas y grain bowls reciben un set de utensilios. Dile al huésped el nombre del platillo al colocarlo en la mesa, y pregunta si necesita algo más antes de retirarte. Da seguimiento de 2 a 3 minutos después de entregar la comida — esperar demasiado causa frustración si falta algo.

Empacar pedidos para llevar: Revisa los artículos cuidadosamente contra el ticket. Pregunta a los huéspedes que recogen su pedido si desean utensilios y condimentos; los pedidos en línea ya deben incluirlos. Los pedidos con papas fritas o camote frito reciben 3 paquetes de ketchup; las ensaladas y grain bowls reciben 1 set de utensilios. Siempre anuncia el nombre del pedido en voz alta y clara, y repite el pedido al huésped para asegurarte de que vaya a la persona correcta.

Revisiones del lobby: Haz revisiones del lobby al menos cada 30 minutos, incluyendo reabastecimiento, limpieza de estaciones de bebidas, limpieza de mesas, barrido puntual y toques de mesa. Limpia y despeja las mesas inmediatamente después de que los huéspedes se van, usando un paño limpio y debidamente sanitizado. Asegúrate de que los asientos estén limpios y en su lugar, barre cualquier basura o migajas, y siempre lávate las manos después de limpiar.`,
      questions: [
        {
          text: "¿Cuál es el saludo estándar al contestar el teléfono para un pedido?",
          choices: [
            "Solo decir \"hola\"",
            "Identificar tu restaurante y tu primer nombre (ej. \"Rachel's Kitchen en Express, habla Jennifer, ¿en qué puedo ayudarle?\")",
            "Pedir una tarjeta de crédito primero",
            "Transferir la llamada a un gerente",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Cómo debes dirigirte a un huésped?",
          choices: [
            "Con un apodo como \"amigo\" o \"cariño\"",
            "Como \"Señor\", \"Señora\" o \"Señorita\"",
            "Como sea que se presente",
            "No debes dirigirte a ellos directamente",
          ],
          correctIndex: 1,
        },
        {
          text: "Cuando un huésped pregunta cómo llegar al baño, ¿qué debes hacer?",
          choices: [
            "Señalar directamente con el dedo",
            "Hacer un gesto con la mano abierta y usar puntos de referencia",
            "Acompañarlo personalmente siempre",
            "Decirle que le pregunte a alguien más",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Cuántos paquetes de ketchup vienen con un pedido para llevar de papas fritas o camote frito?",
          choices: ["1", "2", "3", "5"],
          correctIndex: 2,
        },
        {
          text: "¿Con qué frecuencia se deben hacer las revisiones del lobby?",
          choices: [
            "Una vez por turno",
            "Cada 30 minutos",
            "Solo cuando un gerente lo pida",
            "Una vez por hora",
          ],
          correctIndex: 1,
        },
        {
          text: "Al entregar comida, ¿cuánto tiempo después debes dar seguimiento a la mesa?",
          choices: [
            "Inmediatamente, antes de que empiecen a comer",
            "2-3 minutos después de la entrega",
            "Solo si te hacen una seña",
            "Al final de la comida",
          ],
          correctIndex: 1,
        },
        {
          text: "Si no puedes cumplir exactamente con la solicitud de un huésped, ¿qué debes hacer?",
          choices: [
            "Decir que no y seguir adelante",
            "Ofrecer una alternativa que satisfaga su necesidad",
            "Ignorar la solicitud",
            "Llamar a un gerente de inmediato siempre",
          ],
          correctIndex: 1,
        },
        {
          text: "Antes de poner a un huésped en espera por teléfono, ¿qué debes hacer?",
          choices: [
            "Nada, solo ponerlo en espera",
            "Pedir permiso primero",
            "Transferirlo",
            "Colgar y volver a llamar",
          ],
          correctIndex: 1,
        },
      ],
    }
  );

  await upsertModule(
    "Menu & Dietary Restrictions",
    "FOH",
    {
      readingContent: `Today you'll become familiar with the menu and learn about adjustments for dietary restrictions, including the most common restrictions guests have, our bread/side/wrap/pasta options, what to do for food allergies, and some popular menu items.

Vegetarian: a person who does not eat meat, and sometimes other animal products, often for moral, religious, or health reasons. Many menu items can be made vegetarian-friendly with a few modifications — for example, Spinach Salad without bacon, or Chinese Chicken Salad without chicken. The Vegetarian Sandwich needs no modifications. If a guest says they're vegetarian, ask if they're okay with animal products like mayo or cheese.

Vegan: a person who doesn't eat any food derived from animals and typically avoids other animal products too. Certain items can be made vegan with modifications — for example, the Vegetarian Sandwich without goat cheese or mayo, or Tomato Basil Pasta without cheese or chicken stock (substituting water). Gluten-free bread is not vegan; lettuce wraps are also available.

Gluten Free: gluten is a protein found in some grains, including wheat, barley, and rye. We can substitute gluten-free bread, lettuce wraps, or gluten-free pasta. Rachel's Kitchen is not a certified gluten-free facility — all items are prepared in a common kitchen, so guests should use their own judgment. If a guest wants a gluten-free or vegan menu, direct them to rachelskitchen.com/menu, where they can filter the menu by dietary need.

Dairy Free: dairy includes milk and anything made from it, like butter, cheese, ice cream, yogurt, and dried or condensed milk. Most items can be made dairy-free — for example, the Signature Pasta without parmesan or heavy cream, or the Protein Lovers Scramble without cheddar cheese.

Keto: a low-carb, low-sugar, high-fat diet. Several items can be made keto-friendly — for example, the 440 Sandwich as a lettuce wrap with a side of mixed green salad, or the Cobb Salad with no modifications needed.

Food Allergies: if a guest tells you about a food allergy, let them know you'll communicate it to the kitchen manager. Write the allergy in the order notes and select the "ALLERGY" button under the Kitchen Recall menu on the POS. When the order comes back from the kitchen, double-check everything and confirm with the kitchen that proper precautions were taken to avoid cross-contamination.

Entree Selections: guests have choices to make depending on the order. Wraps come in a tortilla specific to each recipe (options include Flour, Spinach, or Whole Wheat Tortilla), and tortillas can also be used instead of bread for a sandwich. Guests who'd rather avoid bread or tortilla can choose Gluten Free Bread or a Lettuce Wrap instead. Most entrees come with a choice of side (exceptions: select breakfast items, salads, and pastas) — breakfast sides include Fresh Fruit Salad or Breakfast Potatoes, while entree sides include French Fries, Sweet Potato Fries, Mixed Green Salad, Fresh Fruit Salad, Kettle Chips, or Breakfast Potatoes (onion rings are only available as a separate side, not a side swap). Pastas come with noodles specific to each recipe, with options like Fettuccine, Penne, or Elbow Pasta, and Gluten Free Pasta as an alternative.`,
      questions: [
        {
          text: "What does it mean if a guest says they are vegan?",
          choices: [
            "They don't eat meat but eat dairy",
            "They don't eat any food derived from animals",
            "They avoid gluten only",
            "They avoid sugar only",
          ],
          correctIndex: 1,
        },
        {
          text: "Which menu item can be made vegetarian with NO modifications?",
          choices: [
            "Chinese Chicken Salad",
            "Vegetarian Sandwich",
            "Protein Lovers Scramble",
            "Signature Pasta",
          ],
          correctIndex: 1,
        },
        {
          text: "Is Rachel's Kitchen a certified gluten-free facility?",
          choices: [
            "Yes, completely gluten-free",
            "No - all items are prepared in a common kitchen",
            "Only some locations are",
            "Only the bread is gluten-free",
          ],
          correctIndex: 1,
        },
        {
          text: "If a guest wants a Gluten Free or Vegan menu, what should you do?",
          choices: [
            "Guess at what's safe",
            "Direct them to rachelskitchen.com/menu to filter by dietary need",
            "Tell them nothing is available",
            "Only offer salads",
          ],
          correctIndex: 1,
        },
        {
          text: "What should you do if a guest informs you of a food allergy?",
          choices: [
            "Ignore it, the kitchen will figure it out",
            "Write it in the order notes and select \"ALLERGY\" under Kitchen Recall",
            "Tell them to order something else",
            "Just tell the cook verbally and move on",
          ],
          correctIndex: 1,
        },
        {
          text: "What's a Keto-friendly modification for the 440 Sandwich?",
          choices: [
            "Add extra bread",
            "Lettuce wrap with a side of mixed green salad",
            "Add a side of fries",
            "No modification needed",
          ],
          correctIndex: 1,
        },
        {
          text: "What bread/wrap alternatives are available for guests avoiding wheat?",
          choices: [
            "None available",
            "Gluten Free Bread or Lettuce Wrap",
            "Only a smaller portion",
            "White bread only",
          ],
          correctIndex: 1,
        },
      ],
    },
    {
      readingContent: `Hoy te familiarizarás con el menú y aprenderás sobre los ajustes para restricciones alimenticias, incluyendo las restricciones más comunes de los huéspedes, nuestras opciones de pan/acompañamiento/wrap/pasta, qué hacer ante alergias alimenticias y algunos de nuestros platillos más populares.

Vegetariano: una persona que no come carne, y a veces tampoco otros productos animales, frecuentemente por razones morales, religiosas o de salud. Muchos platillos del menú pueden adaptarse para ser aptos para vegetarianos con algunas modificaciones — por ejemplo, la Ensalada de Espinaca sin tocino, o la Ensalada China de Pollo sin pollo. El Sándwich Vegetariano no necesita modificaciones. Si un huésped dice que es vegetariano, pregúntale si está de acuerdo con ciertos productos animales como mayonesa o queso.

Vegano: una persona que no come ningún alimento derivado de animales y que típicamente tampoco usa otros productos animales. Ciertos platillos pueden hacerse veganos con modificaciones — por ejemplo, el Sándwich Vegetariano sin queso de cabra ni mayonesa, o la Pasta de Tomate y Albahaca sin queso ni caldo de pollo (sustituyendo con agua). El pan sin gluten no es vegano; también están disponibles los lettuce wraps.

Sin Gluten: el gluten es una proteína que se encuentra en algunos granos, incluyendo trigo, cebada y centeno. Podemos sustituir con pan sin gluten, lettuce wraps o pasta sin gluten. Rachel's Kitchen no es una instalación certificada libre de gluten — todos los alimentos se preparan en una cocina común, así que los huéspedes deben usar su propio criterio. Si un huésped quiere un menú sin gluten o vegano, dirígelo a rachelskitchen.com/menu, donde puede filtrar el menú según sus necesidades alimenticias.

Sin Lácteos: los lácteos incluyen la leche y todo lo que se hace de ella, como mantequilla, queso, helado, yogur y leche condensada o en polvo. La mayoría de los platillos pueden hacerse sin lácteos — por ejemplo, la Pasta Signature sin queso parmesano ni crema espesa, o el Protein Lovers Scramble sin queso cheddar.

Keto: una dieta baja en carbohidratos, baja en azúcar y alta en grasas. Varios platillos pueden adaptarse para ser aptos para keto — por ejemplo, el Sándwich 440 como lettuce wrap con una porción de ensalada verde mixta, o la Ensalada Cobb sin necesidad de modificaciones.

Alergias Alimenticias: si un huésped te informa de una alergia alimenticia, hazle saber que se lo comunicarás al gerente de cocina. Escribe la alergia en las notas del pedido y selecciona el botón "ALLERGY" bajo el menú "Kitchen Recall" en el POS. Cuando el pedido regrese de la cocina, verifica todo cuidadosamente y confirma con la cocina que se tomaron las precauciones adecuadas para evitar la contaminación cruzada.

Selecciones de Platillos Principales: los huéspedes tienen opciones según el pedido. Los wraps vienen en una tortilla específica para cada receta (las opciones incluyen tortilla de Harina, Espinaca o Trigo Integral), y las tortillas también pueden usarse en lugar de pan para un sándwich. Los huéspedes que prefieran evitar el pan o la tortilla pueden elegir Pan Sin Gluten o un Lettuce Wrap en su lugar. La mayoría de los platillos principales incluyen una guarnición a elegir (excepciones: ciertos platillos de desayuno, ensaladas y pastas) — las guarniciones de desayuno incluyen Ensalada de Fruta Fresca o Papas de Desayuno, mientras que las guarniciones de platillos principales incluyen Papas Fritas, Papas Fritas de Camote, Ensalada Verde Mixta, Ensalada de Fruta Fresca, Kettle Chips o Papas de Desayuno (los aros de cebolla solo están disponibles como guarnición por separado, no como sustitución). Las pastas vienen con la pasta específica de cada receta, con opciones como Fettuccine, Penne o Pasta Codo, y Pasta Sin Gluten como alternativa.`,
      questions: [
        {
          text: "¿Qué significa que un huésped diga que es vegano?",
          choices: [
            "No come carne pero sí lácteos",
            "No come ningún alimento derivado de animales",
            "Solo evita el gluten",
            "Solo evita el azúcar",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué platillo puede hacerse vegetariano SIN modificaciones?",
          choices: [
            "Ensalada China de Pollo",
            "Sándwich Vegetariano",
            "Protein Lovers Scramble",
            "Pasta Signature",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Rachel's Kitchen es una instalación certificada libre de gluten?",
          choices: [
            "Sí, completamente libre de gluten",
            "No - todos los alimentos se preparan en una cocina común",
            "Solo algunas sucursales lo son",
            "Solo el pan es sin gluten",
          ],
          correctIndex: 1,
        },
        {
          text: "Si un huésped quiere un menú sin gluten o vegano, ¿qué debes hacer?",
          choices: [
            "Adivinar qué es seguro",
            "Dirigirlo a rachelskitchen.com/menu para filtrar por necesidad alimenticia",
            "Decirle que no hay nada disponible",
            "Solo ofrecer ensaladas",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué debes hacer si un huésped te informa de una alergia alimenticia?",
          choices: [
            "Ignorarla, la cocina lo resolverá",
            "Escribirla en las notas del pedido y seleccionar \"ALLERGY\" bajo Kitchen Recall",
            "Decirle que pida otra cosa",
            "Solo decírselo al cocinero verbalmente",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Cuál es una modificación Keto para el Sándwich 440?",
          choices: [
            "Agregar pan extra",
            "Lettuce wrap con una porción de ensalada verde mixta",
            "Agregar una porción de papas fritas",
            "No necesita modificación",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué alternativas de pan/wrap hay disponibles para huéspedes que evitan el trigo?",
          choices: [
            "Ninguna disponible",
            "Pan Sin Gluten o Lettuce Wrap",
            "Solo una porción más pequeña",
            "Solo pan blanco",
          ],
          correctIndex: 1,
        },
      ],
    }
  );

  await upsertModule(
    "POS & Preferred Guest",
    "FOH",
    {
      readingContent: `By the end of your fourth day, you should be familiar with taking orders in person and on the phone, redeeming Preferred Guest Points, signing guests up for a Preferred Guest Account, and loading gift cards. At the start of your shift, the Manager on Duty will guide you through using the POS — you'll eventually take orders on your own, but don't be afraid to ask questions.

Take-Out Orders: orders can come in different ways — To-Go (ordered in store), Pick-Up (ordered by phone), Online Pick-Up, Online Delivery (ordered online, picked up by a 3rd party), or Rails (all other 3rd-party orders, like DoorDash and Uber Eats). To find a Pick-Up order that still needs payment, press "All Checks" at the top right, then go to the "Open Orders" tab.

Dining Options: use the "Dining Option" button to switch between Eat In, Take Out, Pick Up, and others. If you forget to set the correct dining option, notify the kitchen and write the correct option on the ticket.

Discounts, Voids, and Comps: press Discount to apply a discount to a single item or the whole check, or select item(s) on the check first and then press Discount. To void an item: select it from the left-hand screen, confirm you wish to "Edit Check," press the three-dot menu at the top right of the order and select "Void Order," then make sure the payment is highlighted and select "Void."

Preferred Guest: greet every guest with a smile — you're the first representation of the Rachel's Kitchen brand they'll see. Before checking out a guest, ask "Do you have a Preferred Guest Account?" If they say no, follow up with "Would you like to sign up for an account?" Guests earn one point for every dollar spent, and points expire after 6 months of inactivity. Rewards: 50 points = any medium drink (coffee, soda, tea, or fresh lemonade); 100 points = any bakery good (cookie or dessert bar); 150 points = any fresh juice or smoothie (up to $8); 300 points = any entree (up to $18, including kids meals).

To add points to an order: select Rewards, look up the customer, select "Look Up" and enter their phone number, then select their account. Registering a new account follows the same steps — at the end, select the newly created account instead of an existing one.

Refunds: processing a refund is a multi-step process — voiding the payment, then voiding the order. Locate the order and select "Update Check," confirm "Edit Check," press the three-dot menu and select "Void Order," then make sure the payment is highlighted and select "Void."

Reading Tickets: extra ingredients appear listed below the original menu item on a ticket. For example, a ticket showing "Chinese Salad" with "Chinese Dressing" and "Grilled Chicken" listed below it should be read as "1 Chinese Salad, Extra Dressing, Extra Grilled Chicken."

Closing Procedure: open the POS menu and select "Cash Drawers," then press "Close" on the correct POS. Count each bill and coin and enter the total, which should match the Expected Balance (starting cash plus cash received during the day). Once everything is counted, press "Done Counting," then "Close Drawer." Return to the main POS menu, select "Close Out Day," and follow the prompts: Capture Manually, Print Report, and End Day.`,
      questions: [
        {
          text: "What should you ask every guest before checking out?",
          choices: [
            "Nothing, just complete the sale",
            "If they have a Preferred Guest Account",
            "For a tip",
            "Their phone number only if paying by card",
          ],
          correctIndex: 1,
        },
        {
          text: "How many points does a guest earn per dollar spent?",
          choices: [
            "1 point per dollar",
            "5 points per dollar",
            "10 points per dollar",
            "0.5 points per dollar",
          ],
          correctIndex: 0,
        },
        {
          text: "How many points are needed to redeem a Fresh Juice or Smoothie?",
          choices: ["50 points", "100 points", "150 points", "300 points"],
          correctIndex: 2,
        },
        {
          text: "After how many months of inactivity do Preferred Guest points expire?",
          choices: ["3 months", "6 months", "12 months", "They never expire"],
          correctIndex: 1,
        },
        {
          text: "What's the first step to process a refund?",
          choices: [
            "Call the guest's bank",
            "Locate the order and select \"Update Check\"",
            "Give cash from the register immediately",
            "Delete the order",
          ],
          correctIndex: 1,
        },
        {
          text: "If you need to find a Pick-Up order that still needs payment, where do you look?",
          choices: [
            "The \"Open Orders\" tab under \"All Checks\"",
            "The kitchen printer",
            "Ask another employee",
            "It can't be found once placed",
          ],
          correctIndex: 0,
        },
        {
          text: "At closing, after counting all cash and coins, what should you press?",
          choices: ["Nothing further is needed", "\"Done Counting\"", "\"Cancel\"", "\"Refund\""],
          correctIndex: 1,
        },
        {
          text: "What's the correct dining option for an order picked up by DoorDash or Uber Eats?",
          choices: ["Eat In", "To-Go", "Rails", "Online Pick-Up"],
          correctIndex: 2,
        },
      ],
    },
    {
      readingContent: `Al final de tu cuarto día, deberás estar familiarizado con tomar pedidos en persona y por teléfono, canjear Puntos de Huésped Preferido, inscribir huéspedes en una Cuenta de Huésped Preferido y cargar tarjetas de regalo. Al inicio de tu turno, el Gerente en Turno te guiará en el uso del POS — eventualmente tomarás pedidos por tu cuenta, pero no temas hacer preguntas.

Pedidos para Llevar: los pedidos pueden tomarse de diferentes formas — To-Go (pedido en tienda), Pick-Up (pedido por teléfono), Online Pick-Up, Online Delivery (pedido en línea, recogido por un tercero), o Rails (todos los demás pedidos de terceros, como DoorDash y Uber Eats). Para encontrar un pedido Pick-Up que aún necesita pago, presiona "All Checks" en la esquina superior derecha, luego ve a la pestaña "Open Orders".

Opciones de Comida: usa el botón "Dining Option" para cambiar entre Eat In, Take Out, Pick Up y otros. Si olvidas establecer la opción correcta, notifica a la cocina y escribe la opción correcta en el ticket.

Descuentos, Anulaciones y Cortesías: presiona Discount para aplicar un descuento a un solo artículo o a toda la cuenta, o selecciona el/los artículo(s) primero y luego presiona Discount. Para anular un artículo: selecciónalo en la pantalla izquierda, confirma que deseas "Edit Check", presiona el menú de tres puntos en la esquina superior derecha del pedido y selecciona "Void Order", luego asegúrate de que el pago esté resaltado y selecciona "Void".

Huésped Preferido: saluda a cada huésped con una sonrisa — eres la primera representación de la marca Rachel's Kitchen que verán. Antes de cobrar a un huésped, pregunta "¿Tiene una Cuenta de Huésped Preferido?" Si dice que no, continúa con "¿Le gustaría inscribirse en una cuenta?" Los huéspedes ganan un punto por cada dólar gastado, y los puntos expiran después de 6 meses de inactividad. Recompensas: 50 puntos = cualquier bebida mediana (café, soda, té o limonada fresca); 100 puntos = cualquier producto de panadería (galleta o barra de postre); 150 puntos = cualquier jugo fresco o smoothie (hasta $8); 300 puntos = cualquier platillo principal (hasta $18, incluyendo platillos infantiles).

Para agregar puntos a un pedido: selecciona Rewards, busca al cliente, selecciona "Look Up" e ingresa su número de teléfono, luego selecciona su cuenta. Registrar una cuenta nueva sigue los mismos pasos — al final, selecciona la cuenta recién creada en lugar de una existente.

Reembolsos: procesar un reembolso es un proceso de varios pasos — anular el pago, luego anular el pedido. Localiza el pedido y selecciona "Update Check", confirma "Edit Check", presiona el menú de tres puntos y selecciona "Void Order", luego asegúrate de que el pago esté resaltado y selecciona "Void".

Lectura de Tickets: los ingredientes extra aparecen listados debajo del artículo original del menú en un ticket. Por ejemplo, un ticket que muestra "Chinese Salad" con "Chinese Dressing" y "Grilled Chicken" listados debajo debe leerse como "1 Ensalada China, Aderezo Extra, Pollo a la Parrilla Extra".

Procedimiento de Cierre: abre el menú del POS y selecciona "Cash Drawers", luego presiona "Close" en el POS correcto. Cuenta cada billete y moneda e ingresa el total, que debe coincidir con el Saldo Esperado (efectivo inicial más el efectivo recibido durante el día). Una vez contado todo, presiona "Done Counting", luego "Close Drawer". Regresa al menú principal del POS, selecciona "Close Out Day" y sigue las indicaciones: Capture Manually, Print Report y End Day.`,
      questions: [
        {
          text: "¿Qué debes preguntarle a cada huésped antes de cobrarle?",
          choices: [
            "Nada, solo completa la venta",
            "Si tiene una Cuenta de Huésped Preferido",
            "Por una propina",
            "Su número de teléfono solo si paga con tarjeta",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Cuántos puntos gana un huésped por cada dólar gastado?",
          choices: [
            "1 punto por dólar",
            "5 puntos por dólar",
            "10 puntos por dólar",
            "0.5 puntos por dólar",
          ],
          correctIndex: 0,
        },
        {
          text: "¿Cuántos puntos se necesitan para canjear un Jugo Fresco o Smoothie?",
          choices: ["50 puntos", "100 puntos", "150 puntos", "300 puntos"],
          correctIndex: 2,
        },
        {
          text: "¿Después de cuántos meses de inactividad expiran los puntos de Huésped Preferido?",
          choices: ["3 meses", "6 meses", "12 meses", "Nunca expiran"],
          correctIndex: 1,
        },
        {
          text: "¿Cuál es el primer paso para procesar un reembolso?",
          choices: [
            "Llamar al banco del huésped",
            "Localizar el pedido y seleccionar \"Update Check\"",
            "Dar efectivo de la caja de inmediato",
            "Eliminar el pedido",
          ],
          correctIndex: 1,
        },
        {
          text: "Si necesitas encontrar un pedido Pick-Up que aún necesita pago, ¿dónde buscas?",
          choices: [
            "La pestaña \"Open Orders\" bajo \"All Checks\"",
            "La impresora de cocina",
            "Preguntarle a otro empleado",
            "No se puede encontrar una vez realizado",
          ],
          correctIndex: 0,
        },
        {
          text: "Al cerrar, después de contar todo el efectivo y monedas, ¿qué debes presionar?",
          choices: ["No se necesita nada más", "\"Done Counting\"", "\"Cancel\"", "\"Refund\""],
          correctIndex: 1,
        },
        {
          text: "¿Cuál es la opción de comida correcta para un pedido recogido por DoorDash o Uber Eats?",
          choices: ["Eat In", "To-Go", "Rails", "Online Pick-Up"],
          correctIndex: 2,
        },
      ],
    }
  );

  await upsertModule(
    "Training BOH",
    "BOH Manager",
    {
      readingContent: `Food Safety

Hand Washing: Hands must be kept clean at all times. Wash hands every single time you come into the kitchen, between glove changes, after touching anything on your person, and after touching any chemicals or cleaning products. Wash for at least 20 seconds with hot soapy water.

Temperatures: Temperature monitoring is a crucial part of keeping food fresh and safe for consumption. Hot holding: 135°F. Cold holding: 41°F or below. Danger Zone: between 41°F and 135°F. If any food is in the danger zone for over 2 hours, it must be discarded.

Team Health

It's important for the whole team to be in good physical health while on duty. If any team members are sick they must be without symptoms for at least 24 hours before returning to work — without the use of medicine.

Employee Health Policy: Personal hygiene starts at home when you get ready for work each day. As a food handler, you're responsible for taking care of your health to prevent foodborne illness. Tell your employer if you've been diagnosed with Salmonella, Typhoid Fever, Shigella, Shiga toxin-producing E. coli, Hepatitis A, or Norovirus, or if you have vomiting, diarrhea, a sore throat with fever, infected cuts or wounds, or jaundice. An easy way to remember the Big 6 foodborne illnesses: "Send The Sick Employees Home" — Salmonella, Typhoid Fever, Shigella, E. coli, Hepatitis A, and Norovirus.

Food Quality

Contamination comes in three forms:
- Physical: a chipped nail, hair, lint, plastic, or pests. Keep stations clear of rags, fix damaged tools and equipment immediately, and contact pest control at any sign of pests.
- Biological: bacteria, fungus, or other microorganisms in spoiled food. Check stored food daily — anything visibly spoiled, that smells off, or has an expired label must be thrown away.
- Chemical: cleaning supplies near food surfaces can cause illness. Only a clean sanitized rag should touch food contact surfaces.
Any of these contaminants cancels out the quality of the food, and it must be thrown away.

Prep: Prep is essential to food quality and consistency — every piece should be prepped the same way every time. For example, cut fruit in 1" cubes, and weigh portions like Rachel's Chicken Salad to the same weight (7oz) every time. The same applies to Pancake Batter, Tuna Salad, and other prepped items — always follow exact portions from recipe cards.

Making the Food: Keep a clean workspace, wash your hands, and keep hair properly restrained. Portion sizes matter while cooking too — create the same flavor and appearance every time. Pay attention to food while it cooks: leaving the grill unattended can overcook chicken, and unattended pasta turns mushy. Do not leave food while it's cooking.

Corrections

Physical Contamination: if you find a physical contaminant (like hair) in any food, it must be thrown away and the order remade.

Refrigeration: if a unit stops working or isn't cooling properly, add ice to cool it down — double up containers on the line and place ice in the lower one. Monitor the temperature and keep it at 41 degrees or below. Keep doors and lids closed as much as possible, and record it on the temperature logs if it goes on for a long period.

Sanitizer: sanitizer in your 3-comp sink or buckets must read 200 PPM (sanitizer solution) or 50-100 PPM (chlorine solution) on a test strip. If it's too strong, dilute with more water and retest.

Damaged Containers & Plates: if any storage container, lid, plate, or utensil is cracked, melted, or damaged, discard and replace it immediately — it's no longer safe to use.

Having Food Sent Back: once food has arrived at a table, it cannot be taken back into the kitchen, regardless of the reason — this avoids potential outside contamination. Offer to remake the plate instead.

Labels

Every food item in the kitchen, walk-in, and dry storage must be labeled, using the Date Code Genie. Check labels every day to make sure nothing on the line is expired. Rotate all items following FIFO — older items in front to be used first, newer items in back. Never change a label on an expired product — if it's expired and gone bad, discard it and grab a new one.

Special Order Meanings

Split: order split in half, served on two plates — each plate gets a full side if one comes with the order. This is different from an Extra Plate request.
Extra Plate: just an extra plate, no food being split.
*ALLERGY*: the guest has an allergy that may require medical care — be extra careful to avoid contamination.
Chopped: chop all ingredients (only applies to salads).`,
      questions: [
        {
          text: "How long must a sick team member be symptom-free (without medicine) before returning to work?",
          choices: ["12 hours", "24 hours", "48 hours", "72 hours"],
          correctIndex: 1,
        },
        {
          text: "What's the mnemonic for the Big 6 foodborne illnesses?",
          choices: [
            "Wash Your Hands Daily",
            "Send The Sick Employees Home",
            "Keep Food Cold Always",
            "Clean As You Go",
          ],
          correctIndex: 1,
        },
        {
          text: "What should you do if a unit stops cooling properly?",
          choices: [
            "Ignore it until maintenance arrives",
            "Add ice and double up containers, keeping food at 41°F or below",
            "Move all food to the freezer immediately",
            "Turn off the unit completely",
          ],
          correctIndex: 1,
        },
        {
          text: "What PPM should sanitizer solution read on a test strip?",
          choices: ["50 PPM", "100 PPM", "200 PPM", "500 PPM"],
          correctIndex: 2,
        },
        {
          text: "What should you do with a storage container that's cracked or melted?",
          choices: [
            "Keep using it if it still holds food",
            "Discard and replace it immediately",
            "Only use it for dry storage",
            "Wash it twice before reuse",
          ],
          correctIndex: 1,
        },
        {
          text: "Can food that's arrived at a table be taken back to the kitchen?",
          choices: [
            "Yes, if it hasn't been touched",
            "No, never — remake the plate instead",
            "Only if the guest asks nicely",
            "Only during slow periods",
          ],
          correctIndex: 1,
        },
        {
          text: "What system is used to label food items in the kitchen?",
          choices: ["Date Code Genie", "A handwritten log", "Sticky notes", "No system is used"],
          correctIndex: 0,
        },
        {
          text: "What does 'Split' mean on a special order?",
          choices: [
            "The order is cancelled",
            "The order is split in half onto two plates",
            "The order gets extra sauce",
            "The order is for a to-go box",
          ],
          correctIndex: 1,
        },
        {
          text: "What does *ALLERGY* mean on a ticket?",
          choices: [
            "The item is spicy",
            "The guest has an allergy that may require medical care",
            "The item is out of stock",
            "The guest wants it chopped",
          ],
          correctIndex: 1,
        },
      ],
    },
    {
      readingContent: `Seguridad Alimenticia

Lávese las Manos: Las manos siempre deben estar limpias. Lávese las manos cada vez que entre a la cocina, en cada cambio de guantes, después de tocarse la cara, el cabello o la piel, y después de sacar la basura o tocar productos químicos/de limpieza. Lave las manos por lo menos 20 segundos con agua caliente y jabón.

Temperaturas Adecuadas: Mantener temperaturas adecuadas es importante para conservar la calidad de la comida y reducir el número de gérmenes a niveles seguros. Zona de mantenimiento caliente: 135°F. Zona de mantenimiento frío: 41°F o menos. Zona de peligro: entre 41°F y 135°F. Comida que se quedó en la zona de peligro por más de 2 horas siempre se debe tirar.

Política de Salud del Empleado

Es muy importante la higiene personal y la salud de los empleados. Si se encuentra con estos síntomas, avísele a su encargado inmediatamente: vómito, diarrea, dolor de garganta con fiebre, cortadas o heridas infectadas, o ictericia. No puede trabajar de nuevo hasta estar libre de síntomas por 24 horas sin el uso de medicina.

Calidad de la Comida

La contaminación viene en tres formas:
- Física: una uña rota, cabello, pelusa, plástico o plagas. Mantenga las estaciones libres de trapos, repare herramientas y equipo dañado de inmediato, y contacte control de plagas ante cualquier señal.
- Biológica: bacterias, hongos u otros microorganismos en comida echada a perder. Revise la comida almacenada diariamente - cualquier cosa visiblemente dañada, que huela mal, o con etiqueta vencida debe tirarse.
- Química: los productos de limpieza cerca de superficies de comida pueden causar enfermedades. Solo un trapo limpio y sanitizado debe tocar superficies de contacto con comida.
Cualquiera de estos contaminantes cancela la calidad de la comida, y debe tirarse.

Preparación: La preparación es esencial para la calidad y consistencia de la comida - cada pieza debe prepararse de la misma manera cada vez. Por ejemplo, corte la fruta en cubos de 1 pulgada, y pese porciones como la Ensalada de Pollo de Rachel's al mismo peso (7oz) cada vez. Lo mismo aplica para la Masa de Panqueques, Ensalada de Atún, y otros artículos - siempre siga las porciones exactas de las tarjetas de recetas.

Preparando la Comida: Mantenga un espacio de trabajo limpio, lávese las manos, y mantenga el cabello bien sujeto. Las porciones también importan al cocinar - cree el mismo sabor y apariencia cada vez. Preste atención a la comida mientras se cocina: dejar la parrilla sin atender puede quemar el pollo, y la pasta sin atender se vuelve blanda. No deje la comida mientras se está cocinando.

Correcciones

Contaminación Física: si encuentra un contaminante físico (como cabello) en cualquier comida, debe tirarse y el pedido debe rehacerse.

Refrigeración: si una unidad deja de funcionar o no está enfriando correctamente, agregue hielo para enfriarla - duplique los contenedores en la línea y coloque hielo en el de abajo. Monitoree la temperatura y manténgala a 41 grados o menos. Mantenga las puertas y tapas cerradas tanto como sea posible, y registre esto en los registros de temperatura si continúa por un período largo.

Sanitizante: el sanitizante en su fregadero de 3 compartimentos o baldes debe marcar 200 PPM (solución sanitizante) o 50-100 PPM (solución de cloro) en una tira de prueba. Si está demasiado fuerte, diluya con más agua y vuelva a probar.

Contenedores y Platos Dañados: si cualquier contenedor de almacenamiento, tapa, plato o utensilio está agrietado, derretido o dañado, deséchelo y reemplácelo de inmediato - ya no es seguro para usar.

Comida Devuelta: una vez que la comida ha llegado a una mesa, no puede regresarse a la cocina, sin importar la razón - esto evita posible contaminación externa. Ofrezca rehacer el plato en su lugar.

Etiquetas

Cada artículo de comida en la cocina, walk-in, y almacén seco debe estar etiquetado, usando el Date Code Genie. Revise las etiquetas todos los días para asegurarse de que nada en la línea esté vencido. Rote todos los artículos siguiendo FIFO - los artículos más viejos al frente para usarse primero, los más nuevos atrás. Nunca cambie una etiqueta en un producto vencido - si está vencido y echado a perder, deséchelo y tome uno nuevo.

Significados de Pedidos Especiales

Split: pedido dividido a la mitad, servido en dos platos - cada plato recibe una porción completa del acompañante si el pedido incluye uno. Esto es diferente a cuando alguien pide un Plato Extra.
Plato Extra: solo un plato adicional, sin dividir comida.
*ALLERGY*: el huésped tiene una alergia que puede requerir atención médica - tenga mucho cuidado de evitar la contaminación.
Chopped: picar todos los ingredientes (esto solo aplica a ensaladas).`,
      questions: [
        {
          text: "¿Cuántas horas debe estar un empleado enfermo libre de síntomas (sin medicina) antes de regresar a trabajar?",
          choices: ["12 horas", "24 horas", "48 horas", "72 horas"],
          correctIndex: 1,
        },
        {
          text: "¿Cuál es la frase para recordar las 6 principales enfermedades transmitidas por alimentos?",
          choices: [
            "Lávese las Manos Siempre",
            "Mande a Casa a los Empleados Enfermos",
            "Mantenga la Comida Fría Siempre",
            "Limpie Mientras Trabaja",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué debe hacer si una unidad deja de enfriar correctamente?",
          choices: [
            "Ignorarlo hasta que llegue mantenimiento",
            "Agregar hielo y duplicar contenedores, manteniendo la comida a 41°F o menos",
            "Mover toda la comida al congelador de inmediato",
            "Apagar la unidad por completo",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué PPM debe marcar la solución sanitizante en una tira de prueba?",
          choices: ["50 PPM", "100 PPM", "200 PPM", "500 PPM"],
          correctIndex: 2,
        },
        {
          text: "¿Qué debe hacer con un contenedor de almacenamiento agrietado o derretido?",
          choices: [
            "Seguir usándolo si todavía sostiene comida",
            "Desecharlo y reemplazarlo de inmediato",
            "Solo usarlo para almacenamiento seco",
            "Lavarlo dos veces antes de reusar",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Se puede regresar a la cocina comida que ya llegó a una mesa?",
          choices: [
            "Sí, si no se ha tocado",
            "No, nunca - rehacer el plato en su lugar",
            "Solo si el huésped lo pide amablemente",
            "Solo durante horas lentas",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué sistema se usa para etiquetar los artículos de comida en la cocina?",
          choices: ["Date Code Genie", "Un registro escrito a mano", "Notas adhesivas", "No se usa ningún sistema"],
          correctIndex: 0,
        },
        {
          text: "¿Qué significa 'Split' en un pedido especial?",
          choices: [
            "El pedido se cancela",
            "El pedido se divide a la mitad en dos platos",
            "El pedido lleva salsa extra",
            "El pedido es para llevar",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué significa *ALLERGY* en un ticket?",
          choices: [
            "El artículo es picante",
            "El huésped tiene una alergia que puede requerir atención médica",
            "El artículo no está disponible",
            "El huésped lo quiere picado",
          ],
          correctIndex: 1,
        },
      ],
    }
  );

  await upsertModule(
    "FOH Managers & Shift Leads",
    "FOH Managers & Shift Leads",
    {
      readingContent: `FOH Role Descriptions & Responsibilities

The responsibility of a FOH Manager or Shift Lead is to ensure all aspects of the FOH are running smoothly. This includes but isn't limited to: training, delegating tasks, and dealing with guest complaints.

Delegating: knowing how and when to delegate keeps your team running smoothly. For example, if you know you get a lunch rush around 12:00pm, at 11:30 make sure you and your team stock the smoothie station, stock and clean the drink station, and clean the lobby. During the rush, place your team where they'll do best — the most efficient person on the smoothie station should be making drinks rather than bussing tables, and a team member with excellent customer service could be taking orders. When delegating, also know where to place yourself — move your team so they work best, and make sure you're where your help is needed most.

Training: training doesn't stop after someone's first day — whether it's someone's first day or they've worked there for years, everyone needs training sometimes. If someone is struggling in certain areas, give them tips and advice, be hands-on when teaching, and don't just have them refer to guides or recipe cards — do your best to teach through example.

Guest Complaints: if a guest approaches with a complaint, listen to what they have to say and provide a solution to satisfy their needs. For example — Guest: "I ordered my sandwich with no cheese, but it still has cheese." Team Member: "I'm sorry about that, we'll have a new one with no cheese right out for you." If a guest has been waiting a long time, check in on them, offer them something like water while they wait, and check with the kitchen on timing so you can update the guest.

Slack: Slack is the app used by corporate (RDR) for ongoing communication with all locations. You'll receive messages about specials, guest promotions, online store reviews, and more — these are location-specific and require your attention and involvement.

Corrections — What To Do If:
Menu Boards stop working: first try reconnecting to WiFi. If that doesn't work, disconnect the JBC box (placed below or behind the TV), wait 60 seconds, then plug it back in. If neither option works, the cord connecting the TV to the box may need to be replaced.
Smoothie Station stops working: if it can no longer hold foods at 41 degrees or less, bring everything down to half stocked, and place bags of ice wherever space is available. Keep the door and top cover closed as often as possible, and contact someone to repair it immediately.
Freezer stops working: keep the door closed as much as possible, and place bags of ice inside — keeping smaller amounts of berries and frozen yogurt helps too. Contact someone to repair it immediately.
Date Code Genie needs updates: make sure it's connected to WiFi, log out of any logged-in profile, then click "Download Updates" below the login option and wait for it to complete — sync all items if prompted.
Incident or Injury: any time an incident or injury occurs, a report must be filled out, written clearly, and signed by a manager on duty. Let your General Manager know immediately.`,
      questions: [
        {
          text: "At 11:30am before a 12pm lunch rush, what should you have your team do?",
          choices: [
            "Take a break",
            "Stock the smoothie station, stock/clean the drink station, and clean the lobby",
            "Close early",
            "Start closing procedures",
          ],
          correctIndex: 1,
        },
        {
          text: "During a rush, where should the most efficient smoothie-maker be placed?",
          choices: ["Bussing tables", "Making drinks at the smoothie station", "Answering the phone", "On break"],
          correctIndex: 1,
        },
        {
          text: "When training a team member, what's the best approach?",
          choices: [
            "Just have them read the guides",
            "Be hands-on and teach through example",
            "Let them figure it out alone",
            "Skip training if they've worked there a while",
          ],
          correctIndex: 1,
        },
        {
          text: "What app does corporate (RDR) use for ongoing communication?",
          choices: ["Email only", "Slack", "A phone tree", "Text messages only"],
          correctIndex: 1,
        },
        {
          text: "If the Smoothie Station can no longer hold food at 41°F or below, what should you do?",
          choices: [
            "Keep it fully stocked anyway",
            "Bring everything down to half stocked and add ice",
            "Turn it off completely",
            "Move all food to the freezer",
          ],
          correctIndex: 1,
        },
        {
          text: "Where is the JBC box usually located when fixing a Menu Board issue?",
          choices: ["In the walk-in", "Below or behind the TV", "At the front register", "In the office"],
          correctIndex: 1,
        },
        {
          text: "If an incident or injury occurs, what must happen?",
          choices: [
            "Nothing, just continue working",
            "A report must be filled out and signed by a manager, and the GM told immediately",
            "Only tell a coworker",
            "Wait until end of shift to mention it",
          ],
          correctIndex: 1,
        },
      ],
    },
    {
      readingContent: `Descripciones de Roles y Responsabilidades del FOH

La responsabilidad de un Gerente de FOH o Líder de Turno es asegurar que todos los aspectos del FOH funcionen sin problemas. Esto incluye, entre otras cosas: capacitación, delegar tareas, y manejar quejas de huéspedes.

Delegar: saber cómo y cuándo delegar mantiene a su equipo funcionando sin problemas. Por ejemplo, si sabe que tiene una hora pico de almuerzo alrededor de las 12:00pm, a las 11:30 asegúrese de que usted y su equipo abastezcan la estación de smoothies, abastezcan y limpien la estación de bebidas, y limpien el lobby. Durante la hora pico, coloque a su equipo donde mejor se desempeñen - la persona más eficiente en la estación de smoothies debería estar haciendo bebidas en lugar de limpiar mesas, y un miembro del equipo con excelente servicio al cliente podría estar tomando pedidos. Al delegar, también necesita saber dónde colocarse usted mismo.

Capacitación: la capacitación no termina después del primer día de alguien - ya sea el primer día de alguien o si han trabajado ahí por años, todos necesitan capacitación a veces. Si alguien está teniendo dificultades en ciertas áreas, déles consejos, sea práctico al enseñar, y no solo los remita a guías o tarjetas de recetas - haga su mejor esfuerzo para enseñar con el ejemplo.

Quejas de Huéspedes: si un huésped se acerca con una queja, escuche lo que tiene que decir y ofrézcale una solución que satisfaga sus necesidades. Por ejemplo - Huésped: "Pedí mi sándwich sin queso, pero todavía tiene queso." Miembro del equipo: "Lamento eso, le traeremos uno nuevo sin queso enseguida." Si un huésped ha estado esperando mucho tiempo, pregúntele cómo está, ofrézcale algo como un vaso de agua mientras espera, y consulte con la cocina sobre el tiempo para poder actualizar al huésped.

Slack: Slack es la aplicación que usa corporativo (RDR) para comunicación continua con todas las ubicaciones. Recibirá mensajes sobre especiales, promociones para huéspedes, reseñas de la tienda en línea, y más - estos son específicos de la ubicación y requieren su atención e involucramiento.

Correcciones - Qué Hacer Si:
Los Menu Boards dejan de funcionar: primero intente reconectarse al WiFi. Si eso no funciona, desconecte la caja JBC (ubicada debajo o detrás de la TV), espere 60 segundos, y vuelva a conectarla. Si ninguna opción funciona, puede que el cable que conecta la TV a la caja necesite reemplazarse.
La Estación de Smoothies deja de funcionar: si ya no puede mantener la comida a 41 grados o menos, baje todo a la mitad de abastecimiento, y coloque bolsas de hielo donde haya espacio disponible. Mantenga la puerta y la tapa superior cerradas tanto como sea posible, y contacte a alguien para repararla de inmediato.
El Congelador deja de funcionar: mantenga la puerta cerrada tanto como sea posible, y coloque bolsas de hielo adentro - mantener cantidades más pequeñas de moras y yogur congelado también ayuda. Contacte a alguien para repararlo de inmediato.
El Date Code Genie necesita actualizaciones: asegúrese de que esté conectado al WiFi, cierre sesión de cualquier perfil conectado, luego haga clic en "Download Updates" debajo de la opción de inicio de sesión y espere a que termine - sincronice todos los artículos si se le solicita.
Incidente o Lesión: cada vez que ocurra un incidente o lesión, se debe llenar un reporte, escrito claramente y firmado por un gerente en turno. Avísele a su Gerente General de inmediato.`,
      questions: [
        {
          text: "A las 11:30am antes de una hora pico de almuerzo a las 12pm, ¿qué debe hacer que su equipo haga?",
          choices: [
            "Tomar un descanso",
            "Abastecer la estación de smoothies, abastecer/limpiar la estación de bebidas, y limpiar el lobby",
            "Cerrar temprano",
            "Comenzar los procedimientos de cierre",
          ],
          correctIndex: 1,
        },
        {
          text: "Durante una hora pico, ¿dónde debe colocarse a la persona más eficiente haciendo smoothies?",
          choices: ["Limpiando mesas", "Haciendo bebidas en la estación de smoothies", "Contestando el teléfono", "De descanso"],
          correctIndex: 1,
        },
        {
          text: "Al capacitar a un miembro del equipo, ¿cuál es el mejor enfoque?",
          choices: [
            "Solo hacer que lean las guías",
            "Ser práctico y enseñar con el ejemplo",
            "Dejar que lo descubran solos",
            "Omitir la capacitación si ya llevan tiempo trabajando ahí",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué aplicación usa corporativo (RDR) para comunicación continua?",
          choices: ["Solo correo electrónico", "Slack", "Un árbol telefónico", "Solo mensajes de texto"],
          correctIndex: 1,
        },
        {
          text: "Si la Estación de Smoothies ya no puede mantener la comida a 41°F o menos, ¿qué debe hacer?",
          choices: [
            "Mantenerla completamente abastecida de todos modos",
            "Bajar todo a la mitad de abastecimiento y agregar hielo",
            "Apagarla por completo",
            "Mover toda la comida al congelador",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Dónde se ubica usualmente la caja JBC al solucionar un problema de Menu Board?",
          choices: ["En el walk-in", "Debajo o detrás de la TV", "En la caja registradora principal", "En la oficina"],
          correctIndex: 1,
        },
        {
          text: "Si ocurre un incidente o lesión, ¿qué debe pasar?",
          choices: [
            "Nada, solo continuar trabajando",
            "Se debe llenar un reporte firmado por un gerente, y avisar al GM de inmediato",
            "Solo decirle a un compañero",
            "Esperar hasta el final del turno para mencionarlo",
          ],
          correctIndex: 1,
        },
      ],
    }
  );

  await upsertModule(
    "General Manager Responsibilities & Expectations",
    "General Manager",
    {
      readingContent: `Your Role: A General Manager's role is to manage the day-to-day operations of a restaurant, including hiring, training, managing team members, overseeing budget, quality control, ensuring compliance with health and safety policies, marketing, and enforcing all company policies.

Hygiene in the Workplace: all team members are expected to appear clean and presentable at all times — hair properly and neatly restrained, nails short and clean, a full clean uniform (Rachel's Kitchen shirt, black pants, Rachel's Kitchen cap or visor, black non-slip shoes), and knowing how often and how long hands should be washed. All these guidelines must be followed.

Food Safety: monitor food quality from all aspects at all times — make sure the team is washing hands frequently, changing gloves when needed, and keeping a clean workspace. Check temperatures, and watch portions, cook times, and plating. Communicate with your BOH manager if adjustments are needed. The same standards apply to FOH — anyone making juices & smoothies or running food must follow the same guidelines.

Training: training isn't over once someone is past their first few courses — you may need to retrain someone even if they've been on the team a long time. For example, a 2-year FOH team member making smoothies too large needs to be retrained on measurements and recipes. A BOH team member who leaves their station too often or too long, resulting in overcooked food, needs to be retrained on managing their time while food cooks. Training can also be about smaller details — like being faster, more organized, or less messy. Bring it to their attention, give tips, and acknowledge visible improvement. Be hands-on, and teach through example rather than just referring people to guides.

Scheduling & Labor: scheduling helps you set a solid team during busier hours and manage labor. Labor is expected to stay below 28% — consider how many people are truly needed for a shift. For example, if 4 people are needed for both a morning and closing shift, consider scheduling 3 for each shift plus a mid-shift, cutting 8 scheduled people down to 7 — and if you're there to help, someone could come in later or leave early to minimize total hours.

Division of Time: as General Manager, split your time deliberately — 35% with the FOH team, 35% with the BOH team, 10% on paperwork, and 20% on marketing. Time spent working with your teams helps you see firsthand who needs work in what areas.

Marketing: in-person marketing has helped every Rachel's Kitchen location — something as simple as visiting a nearby office, introducing yourself, and offering samples can bring in regular new guests and even new catering customers. Reach out to people in your area and become a staple in your community.

Slack: Slack is the app used by corporate (RDR) for ongoing communication with all locations — you'll receive location-specific messages about specials, promotions, and online reviews that require your attention and involvement.

Forms: Employee Warning Form (a write-up form for warnings and consequences), Reference Check Form (sent to an applicant's previous employer), Employee Performance Review (thoroughly evaluating work performance and knowledge), Termination Report (records terminations and resignations, and their reasons), Employee Status Change (records a team member's change in status for any reason), and Incident Report (documents any event in which a person is injured or property is damaged).`,
      questions: [
        {
          text: "What percentage should labor be kept below?",
          choices: ["15%", "22%", "28%", "35%"],
          correctIndex: 2,
        },
        {
          text: "How should a General Manager ideally split their time?",
          choices: [
            "All time on paperwork",
            "35% FOH, 35% BOH, 10% paperwork, 20% marketing",
            "50% FOH, 50% BOH only",
            "100% on marketing",
          ],
          correctIndex: 1,
        },
        {
          text: "What's an example of effective in-person marketing?",
          choices: [
            "Posting only on social media",
            "Visiting a nearby office, introducing yourself, and offering samples",
            "Running TV ads",
            "Doing nothing extra",
          ],
          correctIndex: 1,
        },
        {
          text: "Which form is sent to an applicant's previous employer?",
          choices: ["Incident Report", "Reference Check Form", "Termination Report", "Employee Status Change"],
          correctIndex: 1,
        },
        {
          text: "Which form documents an event where a person is injured or property is damaged?",
          choices: [
            "Employee Performance Review",
            "Employee Warning Form",
            "Incident Report",
            "Reference Check Form",
          ],
          correctIndex: 2,
        },
        {
          text: "If a long-time FOH team member starts making smoothies too large, what should happen?",
          choices: [
            "Nothing, they're experienced",
            "They should be retrained on measurements and recipes",
            "They should be moved to BOH",
            "They should be written up immediately",
          ],
          correctIndex: 1,
        },
        {
          text: "What app does corporate use for ongoing communication with all locations?",
          choices: ["Slack", "Text message only", "A printed newsletter", "Phone calls only"],
          correctIndex: 0,
        },
        {
          text: "What's required as part of workplace hygiene for all team members?",
          choices: [
            "Casual clothing is fine",
            "Hair restrained, short clean nails, full clean uniform, proper handwashing",
            "Only managers need to follow hygiene rules",
            "Uniforms are optional",
          ],
          correctIndex: 1,
        },
      ],
    },
    {
      readingContent: `Su Rol: El rol de un Gerente General es manejar las operaciones diarias de un restaurante, incluyendo contratación, capacitación, manejo de miembros del equipo, supervisión del presupuesto, control de calidad, asegurar el cumplimiento de las políticas de salud y seguridad, marketing, y hacer cumplir todas las políticas de la empresa.

Higiene en el Lugar de Trabajo: se espera que todos los miembros del equipo se vean limpios y presentables en todo momento - cabello bien sujeto, uñas cortas y limpias, un uniforme limpio completo (camisa de Rachel's Kitchen, pantalones negros, gorra o visera de Rachel's Kitchen, zapatos negros antideslizantes), y saber con qué frecuencia y por cuánto tiempo deben lavarse las manos. Todas estas pautas deben seguirse.

Seguridad Alimenticia: monitoree la calidad de la comida desde todos los aspectos en todo momento - asegúrese de que el equipo se lave las manos frecuentemente, cambie guantes cuando sea necesario, y mantenga un espacio de trabajo limpio. Revise las temperaturas, y vigile las porciones, tiempos de cocción, y presentación. Comuníquese con su gerente de BOH si se necesitan ajustes. Los mismos estándares aplican al FOH - cualquiera que haga jugos y smoothies o lleve comida debe seguir las mismas pautas.

Capacitación: la capacitación no termina una vez que alguien pasa sus primeros cursos - puede necesitar volver a capacitar a alguien incluso si ha estado en el equipo por mucho tiempo. Por ejemplo, un miembro del equipo de FOH con 2 años haciendo smoothies demasiado grandes necesita ser recapacitado en medidas y recetas. Un miembro del equipo de BOH que deja su estación con demasiada frecuencia o por demasiado tiempo, resultando en comida sobrecocida, necesita ser recapacitado en manejar su tiempo mientras la comida se cocina. La capacitación también puede ser sobre detalles más pequeños - como ser más rápido, más organizado, o menos desordenado. Llame la atención sobre esto, dé consejos, y reconozca la mejora visible. Sea práctico, y enseñe con el ejemplo en lugar de solo remitir a la gente a guías.

Horarios y Mano de Obra: los horarios le ayudan a establecer un equipo sólido durante las horas más ocupadas y manejar la mano de obra. Se espera que la mano de obra se mantenga por debajo del 28% - considere cuántas personas realmente se necesitan para un turno. Por ejemplo, si se necesitan 4 personas tanto para un turno matutino como de cierre, considere programar 3 para cada turno más un turno intermedio, reduciendo 8 personas programadas a 7 - y si usted está ahí para ayudar, alguien podría llegar más tarde o irse más temprano para minimizar las horas totales.

División del Tiempo: como Gerente General, divida su tiempo deliberadamente - 35% con el equipo de FOH, 35% con el equipo de BOH, 10% en papeleo, y 20% en marketing. El tiempo trabajando con sus equipos le ayuda a ver de primera mano quién necesita trabajo en qué áreas.

Marketing: el marketing en persona ha ayudado a cada ubicación de Rachel's Kitchen - algo tan simple como visitar una oficina cercana, presentarse, y ofrecer muestras puede traer nuevos huéspedes regulares e incluso nuevos clientes de catering. Acérquese a la gente en su área y conviértase en un elemento básico en su comunidad.

Slack: Slack es la aplicación que usa corporativo (RDR) para comunicación continua con todas las ubicaciones - recibirá mensajes específicos de la ubicación sobre especiales, promociones, y reseñas en línea que requieren su atención e involucramiento.

Formularios: Formulario de Advertencia al Empleado (un formulario de amonestación para registrar advertencias y consecuencias), Formulario de Verificación de Referencias (enviado al empleador anterior de un solicitante), Evaluación de Desempeño del Empleado (evaluando a fondo el desempeño laboral y conocimiento), Reporte de Terminación (registra terminaciones y renuncias, y sus razones), Cambio de Estatus del Empleado (registra el cambio de estatus de un miembro del equipo por cualquier razón), y Reporte de Incidente (documenta cualquier evento en el que una persona resulte lesionada o se dañe propiedad).`,
      questions: [
        {
          text: "¿Por debajo de qué porcentaje se debe mantener la mano de obra?",
          choices: ["15%", "22%", "28%", "35%"],
          correctIndex: 2,
        },
        {
          text: "¿Cómo debe dividir idealmente su tiempo un Gerente General?",
          choices: [
            "Todo el tiempo en papeleo",
            "35% FOH, 35% BOH, 10% papeleo, 20% marketing",
            "50% FOH, 50% BOH solamente",
            "100% en marketing",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Cuál es un ejemplo de marketing en persona efectivo?",
          choices: [
            "Publicar solo en redes sociales",
            "Visitar una oficina cercana, presentarse, y ofrecer muestras",
            "Hacer anuncios de TV",
            "No hacer nada adicional",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué formulario se envía al empleador anterior de un solicitante?",
          choices: ["Reporte de Incidente", "Formulario de Verificación de Referencias", "Reporte de Terminación", "Cambio de Estatus del Empleado"],
          correctIndex: 1,
        },
        {
          text: "¿Qué formulario documenta un evento donde una persona resulta lesionada o se daña propiedad?",
          choices: [
            "Evaluación de Desempeño del Empleado",
            "Formulario de Advertencia al Empleado",
            "Reporte de Incidente",
            "Formulario de Verificación de Referencias",
          ],
          correctIndex: 2,
        },
        {
          text: "Si un miembro del equipo de FOH con mucha experiencia empieza a hacer smoothies demasiado grandes, ¿qué debe pasar?",
          choices: [
            "Nada, tiene experiencia",
            "Debe ser recapacitado en medidas y recetas",
            "Debe ser movido a BOH",
            "Debe ser amonestado de inmediato",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué aplicación usa corporativo para comunicación continua con todas las ubicaciones?",
          choices: ["Slack", "Solo mensaje de texto", "Un boletín impreso", "Solo llamadas telefónicas"],
          correctIndex: 0,
        },
        {
          text: "¿Qué se requiere como parte de la higiene en el lugar de trabajo para todos los miembros del equipo?",
          choices: [
            "La ropa casual está bien",
            "Cabello sujeto, uñas cortas y limpias, uniforme limpio completo, lavado de manos adecuado",
            "Solo los gerentes deben seguir las reglas de higiene",
            "Los uniformes son opcionales",
          ],
          correctIndex: 1,
        },
      ],
    }
  );

  await upsertModule(
    "EZ Cater Guide",
    "General Manager",
    {
      readingContent: `What is EZ Cater? EZ Cater is a 3rd party platform used to place and manage catering orders — you can accept orders and view/update ongoing deliveries for guests. Manage these orders at ezmanage.ezcater.com or through the EZManage app. Once signed in, you can view and manage your location's caterings.

Receiving & Accepting Orders: when an order is requested, you'll get a text, push notification, or email. Orders accepted within 15 minutes of being received help boost your store in search rankings, so more potential guests see your store. Once accepted, you can assign a driver for delivery and create a PDF of the order for your team.

Entering Orders: it's best to keep the order open while entering it into the POS to avoid errors. Once entered, compare it against the original order to confirm items, item count, and any extra notes are all accurate.

Discounts & Fees: always apply the EZ Cater discount to the entire order, not by item, and remember to add the corresponding delivery fee. Select "Service Charge" under the Actions Panel, then add the appropriate delivery fee.

Charging & Tips: after confirming the order and adding discounts/fees, select "EZ Cater Payment" on the payment screen. The screen will then show a tip prompt — if a tip was added to the EZ Cater order, enter the tip amount on the customer-facing screen.

Assigning a Driver: you can assign your own in-house drivers in several ways, and all assignments should be made before the driver leaves the store so tracking and customer updates work correctly. Drivers can view and accept orders via a text link, by scanning the QR code on the order sheet, or by logging into the Driver app. Drivers must then provide delivery updates ("Start Delivery" and "Delivery Complete"), which affect your location's EZ Cater Stats.

EZ Cater Stats: EZ Cater tracks operational metrics for every location on a rolling 90-day basis, showing how reliably you're serving EZ Cater customers compared to EZ Cater standards. Stores that meet the standards become "Reliability Rockstars," which elevates search ranking — guests are more likely to click, order, and reorder from locations they see as highly dependable. These stats are reviewed in your Operations Review with the RDR team. Delivery Updates (made by the driver at the start and end of a delivery) affect both the On Time Delivery stat and the Delivery Tracking stat. On Time Acceptance measures the percentage of orders accepted within a certain window during your operating hours — orders placed more than 24 hours in advance have a 4-hour acceptance window, while orders placed less than 24 hours in advance have a 30-minute acceptance window.`,
      questions: [
        {
          text: "What's EZ Cater?",
          choices: [
            "An in-house loyalty program",
            "A 3rd party platform for placing and managing catering orders",
            "A payroll system",
            "A delivery-only app for employees",
          ],
          correctIndex: 1,
        },
        {
          text: "Accepting an order within how many minutes helps boost your store's search ranking?",
          choices: ["5 minutes", "15 minutes", "30 minutes", "60 minutes"],
          correctIndex: 1,
        },
        {
          text: "How should the EZ Cater discount be applied?",
          choices: [
            "To the entire order, not by item",
            "To one item only",
            "It should never be applied",
            "Only to drinks",
          ],
          correctIndex: 0,
        },
        {
          text: "What must happen before a driver leaves the store with an EZ Cater order?",
          choices: [
            "Nothing special",
            "The delivery assignment should be made so tracking works correctly",
            "The driver must call corporate",
            "The order must be unassigned",
          ],
          correctIndex: 1,
        },
        {
          text: "What status do stores get for meeting EZ Cater's metric standards?",
          choices: ["Gold Member", "Reliability Rockstar", "Top Tier", "Preferred Partner"],
          correctIndex: 1,
        },
        {
          text: "What's the acceptance window for an order placed less than 24 hours in advance?",
          choices: ["4 hours", "2 hours", "30 minutes", "10 minutes"],
          correctIndex: 2,
        },
        {
          text: "What updates must a driver provide during an EZ Cater delivery?",
          choices: [
            "None are required",
            "\"Start Delivery\" and \"Delivery Complete\"",
            "Just a phone call at the end",
            "A photo of the receipt only",
          ],
          correctIndex: 1,
        },
      ],
    },
    {
      readingContent: `¿Qué es EZ Cater? EZ Cater es una plataforma de terceros usada para colocar y manejar pedidos de catering - puede aceptar pedidos y ver/actualizar entregas en curso para los huéspedes. Maneje estos pedidos en ezmanage.ezcater.com o a través de la aplicación EZManage. Una vez que inicie sesión, podrá ver y manejar los catering de su ubicación.

Recibir y Aceptar Pedidos: cuando se solicita un pedido, recibirá un texto, notificación push, o correo electrónico. Los pedidos aceptados dentro de 15 minutos de ser recibidos ayudan a mejorar la posición de su tienda en los resultados de búsqueda, para que más huéspedes potenciales vean su tienda. Una vez aceptado, puede asignar un conductor para la entrega y crear un PDF del pedido para su equipo.

Ingresar Pedidos: es mejor mantener el pedido abierto mientras lo ingresa en el POS para evitar errores. Una vez ingresado, compárelo con el pedido original para confirmar que los artículos, la cantidad de artículos, y cualquier nota adicional sean precisos.

Descuentos y Cargos: siempre aplique el descuento de EZ Cater a todo el pedido, no por artículo, y recuerde agregar el cargo de entrega correspondiente. Seleccione "Service Charge" bajo el Panel de Acciones, luego agregue el cargo de entrega apropiado.

Cobro y Propinas: después de confirmar el pedido y agregar descuentos/cargos, seleccione "EZ Cater Payment" en la pantalla de pago. La pantalla luego mostrará una solicitud de propina - si se agregó una propina al pedido de EZ Cater, ingrese el monto de la propina en la pantalla orientada al cliente.

Asignar un Conductor: puede asignar a sus propios conductores internos de varias maneras, y todas las asignaciones deben hacerse antes de que el conductor salga de la tienda para que el rastreo y las actualizaciones al cliente funcionen correctamente. Los conductores pueden ver y aceptar pedidos a través de un enlace de texto, escaneando el código QR en la hoja del pedido, o iniciando sesión en la aplicación Driver. Los conductores deben entonces proporcionar actualizaciones de entrega ("Start Delivery" y "Delivery Complete"), que afectan las Estadísticas de EZ Cater de su ubicación.

Estadísticas de EZ Cater: EZ Cater rastrea métricas operativas para cada ubicación en una base continua de 90 días, mostrando qué tan confiablemente está sirviendo a los clientes de EZ Cater comparado con los estándares de EZ Cater. Las tiendas que cumplen con los estándares se convierten en "Reliability Rockstars", lo cual eleva la posición en búsquedas - los huéspedes tienen más probabilidades de hacer clic, pedir, y volver a pedir de ubicaciones que ven como altamente confiables. Estas estadísticas se revisan en su Revisión de Operaciones con el equipo de RDR. Las Actualizaciones de Entrega (hechas por el conductor al inicio y fin de una entrega) afectan tanto la estadística de Entrega a Tiempo como la de Rastreo de Entrega. La Aceptación a Tiempo mide el porcentaje de pedidos aceptados dentro de una ventana de tiempo durante su horario de operación - los pedidos colocados con más de 24 horas de anticipación tienen una ventana de aceptación de 4 horas, mientras que los pedidos colocados con menos de 24 horas de anticipación tienen una ventana de aceptación de 30 minutos.`,
      questions: [
        {
          text: "¿Qué es EZ Cater?",
          choices: [
            "Un programa de lealtad interno",
            "Una plataforma de terceros para colocar y manejar pedidos de catering",
            "Un sistema de nómina",
            "Una aplicación de entrega solo para empleados",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Aceptar un pedido dentro de cuántos minutos ayuda a mejorar la posición de búsqueda de su tienda?",
          choices: ["5 minutos", "15 minutos", "30 minutos", "60 minutos"],
          correctIndex: 1,
        },
        {
          text: "¿Cómo se debe aplicar el descuento de EZ Cater?",
          choices: [
            "A todo el pedido, no por artículo",
            "Solo a un artículo",
            "Nunca debe aplicarse",
            "Solo a las bebidas",
          ],
          correctIndex: 0,
        },
        {
          text: "¿Qué debe pasar antes de que un conductor salga de la tienda con un pedido de EZ Cater?",
          choices: [
            "Nada especial",
            "La asignación de entrega debe hacerse para que el rastreo funcione correctamente",
            "El conductor debe llamar a corporativo",
            "El pedido debe quedar sin asignar",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué estatus reciben las tiendas por cumplir con los estándares de métricas de EZ Cater?",
          choices: ["Miembro Dorado", "Reliability Rockstar", "Nivel Superior", "Socio Preferido"],
          correctIndex: 1,
        },
        {
          text: "¿Cuál es la ventana de aceptación para un pedido colocado con menos de 24 horas de anticipación?",
          choices: ["4 horas", "2 horas", "30 minutos", "10 minutos"],
          correctIndex: 2,
        },
        {
          text: "¿Qué actualizaciones debe proporcionar un conductor durante una entrega de EZ Cater?",
          choices: [
            "Ninguna es requerida",
            "\"Start Delivery\" y \"Delivery Complete\"",
            "Solo una llamada telefónica al final",
            "Solo una foto del recibo",
          ],
          correctIndex: 1,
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
