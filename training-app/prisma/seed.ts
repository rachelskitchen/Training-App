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
