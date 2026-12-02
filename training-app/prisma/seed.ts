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

  // Only sets a PIN for a brand-new admin account — never overwrites an
  // existing one, so re-seeding can't reset someone's real PIN. Set
  // SEED_ADMIN_PIN in your own .env to pick the PIN for a first-time setup.
  await prisma.employee.upsert({
    where: { email: "kentasaki@rachelskitchen.com" },
    update: {
      name: "Kent Asaki",
      role: "ADMIN",
      restaurantId: trails.id,
    },
    create: {
      name: "Kent Asaki",
      email: "kentasaki@rachelskitchen.com",
      pinHash: await bcrypt.hash(process.env.SEED_ADMIN_PIN ?? "0000", 10),
      role: "ADMIN",
      restaurantId: trails.id,
    },
  });

  await upsertModule(
    "Who We Are",
    "Onboarding",
    {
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
      questions: [
        {
          text: "How do you wash your hands?",
          choices: [
            "Soap, wet hands, rub vigorously for 10 seconds, rinse and dry",
            "Wet hands with warm water, use soap, rub vigorously for 20 seconds, rinse, dry and turn off the water with a paper towel",
            "Wet hands, soap, rinse, dry and turn off water",
            "All of the above",
          ],
          correctIndex: 1,
        },
        {
          text: "Hot food must be kept at or above ___, and cold foods must be kept at or below ___.",
          choices: ["150° and 33° F", "145° and 38° F", "140° and 42° F", "135° and 41° F"],
          correctIndex: 3,
        },
        {
          text: "Is it safe to thaw food on the counter?",
          choices: ["Yes", "No"],
          correctIndex: 1,
        },
        {
          text: "What is the minimum internal cooking temperature for chicken?",
          choices: ["165° F", "135° F", "70° F", "41° F"],
          correctIndex: 0,
        },
        {
          text: "Sanitizer water should be changed every __ hours.",
          choices: ["4", "2", "3", "5"],
          correctIndex: 0,
        },
        {
          text: "What are the steps for cleaning and sanitizing?",
          choices: [
            "Spray with water, wash, sanitize",
            "Rinse, wash, sanitize",
            "Wash, rinse, sanitize",
            "Wash, sanitize, dry",
          ],
          correctIndex: 2,
        },
        {
          text: "An example of cross-contamination is:",
          choices: [
            "It happens when harmful germs are spread onto food, surfaces, hands, or equipment",
            "Changing gloves without washing hands",
            "When raw chicken is mixed with ready-to-eat food",
            "When chemicals touch food",
            "All of the above",
          ],
          correctIndex: 4,
        },
        {
          text: "True or False: I can change a label that is expired, so I can use the item for a few more days.",
          choices: ["True", "False"],
          correctIndex: 1,
        },
        {
          text: "What is the correct order to store food in the refrigerator from top to bottom?",
          choices: [
            "Ready to Eat Foods - Unwashed Fruit and Vegetables - Raw Chicken",
            "Ready to Eat Foods - Raw Chicken - Unwashed Fruit and Vegetables",
            "Unwashed Fruit and Vegetables - Ready to Eat Foods - Raw Chicken",
            "All of the above",
          ],
          correctIndex: 0,
        },
        {
          text: "How should products be rotated?",
          choices: [
            "Put whatever looks good in the front",
            "We don't rotate products",
            "Newest in the back, oldest in the front (f.i.f.o)",
            "Just grab a new label for whatever's expiring",
          ],
          correctIndex: 2,
        },
      ],
    },
    {
      questions: [
        {
          text: "¿Cómo te lavas las manos?",
          choices: [
            "Jabón, mojar las manos, frotar vigorosamente por 10 segundos, enjuagar y secar",
            "Mojar las manos con agua tibia, usar jabón, frotar vigorosamente por 20 segundos, enjuagar, secar y cerrar el agua con una toalla de papel",
            "Mojar las manos, jabón, enjuagar, secar y cerrar el agua",
            "Todas las anteriores",
          ],
          correctIndex: 1,
        },
        {
          text: "La comida caliente debe mantenerse a o por encima de ___, y la comida fría debe mantenerse a o por debajo de ___.",
          choices: ["150° y 33° F", "145° y 38° F", "140° y 42° F", "135° y 41° F"],
          correctIndex: 3,
        },
        {
          text: "¿Es seguro descongelar comida en el mostrador?",
          choices: ["Sí", "No"],
          correctIndex: 1,
        },
        {
          text: "¿Cuál es la temperatura interna mínima de cocción para el pollo?",
          choices: ["165° F", "135° F", "70° F", "41° F"],
          correctIndex: 0,
        },
        {
          text: "El agua del sanitizante debe cambiarse cada __ horas.",
          choices: ["4", "2", "3", "5"],
          correctIndex: 0,
        },
        {
          text: "¿Cuáles son los pasos para limpiar y sanitizar?",
          choices: [
            "Rociar con agua, lavar, sanitizar",
            "Enjuagar, lavar, sanitizar",
            "Lavar, enjuagar, sanitizar",
            "Lavar, sanitizar, secar",
          ],
          correctIndex: 2,
        },
        {
          text: "Un ejemplo de contaminación cruzada es:",
          choices: [
            "Ocurre cuando gérmenes dañinos se propagan a la comida, superficies, manos o equipo",
            "Cambiar guantes sin lavarse las manos",
            "Cuando el pollo crudo se mezcla con comida lista para comer",
            "Cuando los químicos tocan la comida",
            "Todas las anteriores",
          ],
          correctIndex: 4,
        },
        {
          text: "Verdadero o Falso: Puedo cambiar una etiqueta vencida para poder usar el artículo unos días más.",
          choices: ["Verdadero", "Falso"],
          correctIndex: 1,
        },
        {
          text: "¿Cuál es el orden correcto para almacenar comida en el refrigerador de arriba hacia abajo?",
          choices: [
            "Comida Lista para Comer - Frutas y Verduras Sin Lavar - Pollo Crudo",
            "Comida Lista para Comer - Pollo Crudo - Frutas y Verduras Sin Lavar",
            "Frutas y Verduras Sin Lavar - Comida Lista para Comer - Pollo Crudo",
            "Todas las anteriores",
          ],
          correctIndex: 0,
        },
        {
          text: "¿Cómo se deben rotar los productos?",
          choices: [
            "Poner lo que se vea mejor al frente",
            "No rotamos productos",
            "Lo más nuevo atrás, lo más viejo al frente (f.i.f.o)",
            "Solo tomar una etiqueta nueva para lo que esté por vencer",
          ],
          correctIndex: 2,
        },
      ],
    }
  );

  await upsertModule(
    "Guest Service Standards",
    "FOH",
    {
      readingContent: `Training Guide: Day OneGuest Service Standards

Welcome to the Rachel's Kitchen Team! On your first day of training you'll be learning about guest service and how to run food to tables.

By the end of your shift, you should be familiar with the following:

- How to read a ticket and understand modifications
- Proper dialogue when interacting with guests
- How to Check Orders
- Bagging Take-Out Orders

Guest Interaction
Part 1

Welcome every guest with a smile and a friendly "Hello, welcome to Rachel's Kitchen Express". As a guest leaves, thank them for their business. A simple "Thank you" as they leave is appropriate.

Address the guest as "Sir", "Ma'am" , or "Miss". Using nicknames or terms of endearment with guests such as "Lady", "Dude" or "Honey" is strictly prohibited.

When known, use the guests name at least twice during your interaction.

Example: "Hello Mr. Smith, what can I get for you today?" "Thank you for coming in Mr. Smith I hope to see you soon."

When in conversation with guests, represent Rachel's Kitchen in a positive manner. Negative comments about management policy or discussing any complaint with a guest about your job or work environment at Rachel's Kitchen are prohibited.

Guest Interaction
Part 2

When a guest asks for directions such as where the restroom is, gesture with an open hand, rather than pointing. Pointing is seen as rude and abrupt. Use landmarks to direct the guest.
Example: "The restroom is right down the hallway, ma'am."

Own the guest relationship; let the guest know they can come to you with any comments, concerns, or general questions. If you can't answer the question, let the guest know.Example: "I don't know the answer to that question but let me try to find out for you."

Remember that you're always "on stage" when you are on shift and in view of guests. Maintain a positive attitude and body language; make eye contact with guests, smile and be friendly.

Taking Orders

- Answer the phone within 3 rings when possible.
- If taking phone orders identify your restaurant and your first name using the Rachel's Kitchen standard greeting
Example: "Rachel's Kitchen Express, this is Jennifer, how can I help you?"

- Do not place a guest on hold without asking permission to do so.
Example: "Rachel's Kitchen Express, can you please hold?"

- When taking an order, always repeat the order to the guest and double check that everything is correct.

- Always ask if a guest would like Utensils and Condiments for Take-Out orders.

Focus on what you CAN do to satisfy a guests request. Saying "no" and not offering an alternative to meet their needs is not acceptable. Take personal responsibility to see that the guest is satisfied.

Suggestive Selling
If a guest asks for water, ask if they'd like a bottle
When they order soda or tea, suggest a large
When they order a smoothie, suggest adding protein
Remember, you are pivotal in the success of Rachel's Kitchen!

Delivering Food to Tables

- Check items thoroughly and confirm they match the ticket, double check that they are made accurately and that they follow all special instructions
- Each entree receives one napkin
- Each order of Fries or Sweet Potato Tots receives ketchup
- Each Salad or Grain Bowl receives one set of utensils
- When arriving at the table, let the guest know the name of the item
- Before leaving, ask if they need anything else
- After delivering food to a table, follow up after 2-3 minutes to ask if the guest is enjoying everything or if they need anything else. Waiting too long will cause frustration if they need something... extra dressing, ketchup, napkins, etc...
- Try your best to get as much feedback as possible

Bagging Take Out Orders

- Check items thoroughly and confirm they match the ticket , double check that they are made accurately and follow all special instructions
- Upon pickup, ask if guests would like Utensils and Condiments for their order
- Online orders should have Condiments and Utensils included
- Orders with Fries or Sweet potato Tots receive 3 Ketchup Packets
- Salads and Grain Bowls receive 1 set of Utensils each
- Make sure orders are always given to the correct person. Call out the order name loud and clear, then read the order back to the guest

Lobby Checks

- Lobby checks need to be done at least every 30 minutes
- Lobby checks include restocking, cleaning drink stations, bussing tables, spot sweeping and table touches
- Tables should be cleaned and cleared immediately after guests leave
- Wipe tables with a clean and properly sanitized towel
- Before leaving a table, make sure seats are clean and in place and sweep any trash or crumbs off the floor
- Always wash hands after cleaning`,
      questions: [
        {
          text: "What is the correct way to answer a phone call?",
          choices: [
            "Put a customer on hold right away",
            "Answer the phone with a simple \"Hi, how are you?\"",
            "Answer the phone with \"Thank you for calling Rachel's Kitchen. This is Ryan, how can I help you?\"",
            "Answer the phone with \"Rachel's Kitchen\"",
          ],
          correctIndex: 2,
        },
        {
          text: "Do we need to repeat an order to the guest even if the order is for Take-Out?",
          choices: [
            "Yes, always",
            "No, never",
            "Yes, if you couldn't hear them properly",
            "No, only if they ask",
          ],
          correctIndex: 0,
        },
        {
          text: "What is the best way to guide a guest to the restroom?",
          choices: [
            "I'm not sure",
            "\"Restroom is around the corner dude.\"",
            "Show them the way with an open hand gesture",
            "Point to the restroom",
          ],
          correctIndex: 2,
        },
        {
          text: "How long should it take for a smoothie, juice, or espresso drink to be made?",
          choices: [
            "5-7 minutes",
            "12-15 minutes",
            "3-5 minutes",
            "30 seconds",
          ],
          correctIndex: 2,
        },
        {
          text: "Why is it important to do table touches?",
          choices: [
            "To see if they're enjoying their meals and drinks",
            "To see if they need anything else like condiments or extra napkins",
            "To see if they have any feedback",
            "All of the above",
          ],
          correctIndex: 3,
        },
        {
          text: "What is the proper way to deliver food to a table?",
          choices: [
            "Drop off the dishes in the middle of the table and walk away",
            "Say hello, put down the food, then leave",
            "Put down the food and double check that there are no tips on the table",
            "Let the guests know the name of each dish and ask if they need anything else",
          ],
          correctIndex: 3,
        },
        {
          text: "If a guest asks you a question and you don't have an answer, what should you do?",
          choices: [
            "Be honest and say \"I don't know the answer, but let me find out for you\"",
            "Just smile and walk away",
            "Don't answer",
            "\"I don't know, sorry\"",
          ],
          correctIndex: 0,
        },
        {
          text: "What should you do if a guest has a complaint?",
          choices: [
            "Listen and apologize",
            "Just say \"sorry\"",
            "Have another team member handle it",
            "Walk away and get a manager or supervisor",
          ],
          correctIndex: 0,
        },
        {
          text: "What's a good example of Suggestive Selling?",
          choices: [
            "If a guest asks for water, ask if they'd like bottled water",
            "If a guest orders a drink, ask if they'd like a large",
            "When a guest orders a smoothie, ask if they'd like to add protein",
            "All of the above",
          ],
          correctIndex: 3,
        },
        {
          text: "If the restaurant is empty, what is the best thing to do?",
          choices: [
            "Sit at a table and relax",
            "Call a friend and talk about your day",
            "Go Home",
            "Look for side work that needs to be done",
          ],
          correctIndex: 3,
        },
        {
          text: "What's the correct order to bus a table?",
          choices: [
            "Clear away plates/utensils/cups, wipe the table down, then clean crumbs off the seats and floor",
            "Wipe the table down, clear away plates/utensils/cups, then clean crumbs off the seats and floor",
            "Clean crumbs off the seats and floor, clear away plates/utensils/cups, then wipe the table down",
            "Wipe the table down, clean crumbs off the seats and floor, then clear away plates/utensils/cups",
          ],
          correctIndex: 0,
        },
        {
          text: "Is Rachel's Kitchen a gluten-free facility?",
          choices: [
            "Yes, completely",
            "No — all items are prepared in a common kitchen, so guests should use their own judgment",
            "Only on weekends",
            "Only certain locations are",
          ],
          correctIndex: 1,
        },
        {
          text: "What does it mean for a guest to be vegan?",
          choices: [
            "They don't eat meat but eat dairy",
            "They cannot consume any animal products or byproducts",
            "They avoid gluten only",
            "They avoid sugar only",
          ],
          correctIndex: 1,
        },
      ],
    },
    {
      readingContent: `Guía de Capacitación: Día Uno — Estándares de Servicio al Huésped

¡Bienvenido al equipo de Rachel's Kitchen! En tu primer día de capacitación aprenderás sobre el servicio al huésped y cómo llevar comida a las mesas.

Al final de tu turno, deberás estar familiarizado con lo siguiente:

- Cómo leer un ticket y entender las modificaciones
- El diálogo adecuado al interactuar con los huéspedes
- Cómo revisar pedidos
- Cómo empacar pedidos para llevar

Interacción con el Huésped
Parte 1

Recibe a cada huésped con una sonrisa y un amigable "Hola, bienvenido a Rachel's Kitchen Express". Cuando un huésped se va, agradécele por su visita. Un simple "Gracias" al irse es apropiado.

Dirígete al huésped como "Señor", "Señora" o "Señorita". Usar apodos o términos cariñosos con los huéspedes como "linda", "amigo" o "cariño" está estrictamente prohibido.

Cuando conozcas el nombre del huésped, úsalo al menos dos veces durante tu interacción.

Ejemplo: "Hola Sr. Smith, ¿qué le puedo traer hoy?" "Gracias por venir, Sr. Smith, espero verlo pronto."

Cuando converses con los huéspedes, representa a Rachel's Kitchen de manera positiva. Los comentarios negativos sobre políticas de la gerencia o hablar con un huésped sobre alguna queja de tu trabajo o ambiente laboral en Rachel's Kitchen están prohibidos.

Interacción con el Huésped
Parte 2

Cuando un huésped pregunte por direcciones, como dónde está el baño, haz un gesto con la mano abierta en lugar de señalar. Señalar se considera grosero y brusco. Usa puntos de referencia para dirigir al huésped.
Ejemplo: "El baño está al fondo del pasillo, señora."

Haz tuya la relación con el huésped; hazle saber que puede acudir a ti con cualquier comentario, inquietud o pregunta general. Si no puedes responder la pregunta, dile al huésped. Ejemplo: "No sé la respuesta a esa pregunta, pero déjeme averiguarlo por usted."

Recuerda que siempre estás "en escena" cuando estás en turno y a la vista de los huéspedes. Mantén una actitud y lenguaje corporal positivos; haz contacto visual con los huéspedes, sonríe y sé amable.

Tomar Pedidos

- Contesta el teléfono dentro de 3 timbres cuando sea posible.
- Si tomas pedidos por teléfono, identifica tu restaurante y tu primer nombre usando el saludo estándar de Rachel's Kitchen
Ejemplo: "Rachel's Kitchen Express, habla Jennifer, ¿en qué puedo ayudarle?"

- No pongas a un huésped en espera sin pedir permiso primero.
Ejemplo: "Rachel's Kitchen Express, ¿puede esperar un momento?"

- Al tomar un pedido, siempre repítelo al huésped y verifica que todo esté correcto.

- Siempre pregunta si un huésped desea utensilios y condimentos para pedidos para llevar.

Enfócate en lo que SÍ puedes hacer para satisfacer la solicitud de un huésped. Decir "no" sin ofrecer una alternativa para satisfacer sus necesidades no es aceptable. Toma responsabilidad personal para asegurarte de que el huésped quede satisfecho.

Venta Sugestiva
Si un huésped pide agua, pregunta si le gustaría una botella
Cuando pida soda o té, sugiere uno grande
Cuando pida un smoothie, sugiere agregar proteína
¡Recuerda, eres fundamental para el éxito de Rachel's Kitchen!

Entregar Comida a las Mesas

- Revisa los artículos cuidadosamente y confirma que coincidan con el ticket, verifica que estén hechos correctamente y que sigan todas las instrucciones especiales
- Cada platillo principal recibe una servilleta
- Cada orden de papas fritas o camote frito recibe ketchup
- Cada ensalada o grain bowl recibe un set de utensilios
- Al llegar a la mesa, dile al huésped el nombre del platillo
- Antes de retirarte, pregunta si necesita algo más
- Después de entregar la comida a una mesa, da seguimiento a los 2-3 minutos para preguntar si el huésped está disfrutando todo o si necesita algo más. Esperar demasiado causará frustración si necesitan algo... aderezo extra, ketchup, servilletas, etc.
- Haz tu mejor esfuerzo para obtener la mayor cantidad de comentarios posible

Empacar Pedidos para Llevar

- Revisa los artículos cuidadosamente y confirma que coincidan con el ticket, verifica que estén hechos correctamente y sigan todas las instrucciones especiales
- Al recoger, pregunta si los huéspedes desean utensilios y condimentos para su pedido
- Los pedidos en línea deben incluir condimentos y utensilios
- Los pedidos con papas fritas o camote frito reciben 3 paquetes de ketchup
- Las ensaladas y grain bowls reciben 1 set de utensilios cada una
- Asegúrate de que los pedidos siempre se entreguen a la persona correcta. Anuncia el nombre del pedido en voz alta y clara, luego repite el pedido al huésped

Revisiones del Lobby

- Las revisiones del lobby deben hacerse al menos cada 30 minutos
- Las revisiones del lobby incluyen reabastecimiento, limpieza de estaciones de bebidas, limpieza de mesas, barrido puntual y toques de mesa
- Las mesas deben limpiarse y despejarse inmediatamente después de que los huéspedes se van
- Limpia las mesas con un paño limpio y debidamente sanitizado
- Antes de dejar una mesa, asegúrate de que los asientos estén limpios y en su lugar, y barre cualquier basura o migajas del piso
- Siempre lávate las manos después de limpiar`,
      questions: [
        {
          text: "¿Cuál es la forma correcta de contestar una llamada telefónica?",
          choices: [
            "Poner al cliente en espera de inmediato",
            "Contestar con un simple \"Hola, ¿cómo estás?\"",
            "Contestar con \"Gracias por llamar a Rachel's Kitchen. Habla Ryan, ¿en qué puedo ayudarle?\"",
            "Contestar con \"Rachel's Kitchen\"",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Necesitamos repetir un pedido al huésped incluso si es para llevar?",
          choices: [
            "Sí, siempre",
            "No, nunca",
            "Sí, si no se escuchó bien",
            "No, solo si lo piden",
          ],
          correctIndex: 0,
        },
        {
          text: "¿Cuál es la mejor manera de guiar a un huésped al baño?",
          choices: [
            "No estoy seguro",
            "\"El baño está a la vuelta, amigo.\"",
            "Mostrarle el camino con un gesto de mano abierta",
            "Señalar el baño",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Cuánto tiempo debe tomar preparar un smoothie, jugo o bebida de espresso?",
          choices: [
            "5-7 minutos",
            "12-15 minutos",
            "3-5 minutos",
            "30 segundos",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Por qué es importante hacer toques de mesa?",
          choices: [
            "Para ver si están disfrutando su comida y bebida",
            "Para ver si necesitan algo más como condimentos o servilletas extra",
            "Para ver si tienen algún comentario",
            "Todas las anteriores",
          ],
          correctIndex: 3,
        },
        {
          text: "¿Cuál es la forma correcta de entregar comida en una mesa?",
          choices: [
            "Dejar los platillos en medio de la mesa e irse",
            "Decir hola, dejar la comida y luego irse",
            "Dejar la comida y verificar que no haya propinas en la mesa",
            "Decirle al huésped el nombre de cada platillo y preguntar si necesita algo más",
          ],
          correctIndex: 3,
        },
        {
          text: "Si un huésped te hace una pregunta y no sabes la respuesta, ¿qué debes hacer?",
          choices: [
            "Ser honesto y decir \"No sé la respuesta, pero déjeme averiguarlo\"",
            "Solo sonreír e irte",
            "No responder",
            "\"No sé, lo siento\"",
          ],
          correctIndex: 0,
        },
        {
          text: "¿Qué debes hacer si un huésped tiene una queja?",
          choices: [
            "Escuchar y disculparte",
            "Solo decir \"lo siento\"",
            "Dejar que otro compañero lo resuelva",
            "Irte y buscar a un gerente o supervisor",
          ],
          correctIndex: 0,
        },
        {
          text: "¿Cuál es un buen ejemplo de venta sugestiva?",
          choices: [
            "Si un huésped pide agua, preguntar si quiere agua embotellada",
            "Si un huésped pide una bebida, preguntar si la quiere grande",
            "Cuando un huésped pide un smoothie, preguntar si quiere agregar proteína",
            "Todas las anteriores",
          ],
          correctIndex: 3,
        },
        {
          text: "Si el restaurante está vacío, ¿cuál es lo mejor que puedes hacer?",
          choices: [
            "Sentarte en una mesa y relajarte",
            "Llamar a un amigo y platicar sobre tu día",
            "Irte a casa",
            "Buscar trabajo adicional que se pueda hacer",
          ],
          correctIndex: 3,
        },
        {
          text: "¿Cuál es el orden correcto para limpiar una mesa?",
          choices: [
            "Quitar platos/utensilios/vasos, limpiar la mesa con un paño, luego limpiar migajas de los asientos y el piso",
            "Limpiar la mesa con un paño, quitar platos/utensilios/vasos, luego limpiar migajas de los asientos y el piso",
            "Limpiar migajas de los asientos y el piso, quitar platos/utensilios/vasos, luego limpiar la mesa con un paño",
            "Limpiar la mesa con un paño, limpiar migajas de los asientos y el piso, luego quitar platos/utensilios/vasos",
          ],
          correctIndex: 0,
        },
        {
          text: "¿Rachel's Kitchen es una instalación libre de gluten?",
          choices: [
            "Sí, completamente",
            "No — todos los alimentos se preparan en una cocina común, así que los huéspedes deben usar su propio criterio",
            "Solo los fines de semana",
            "Solo algunas ubicaciones",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué significa que un huésped sea vegano?",
          choices: [
            "No come carne pero sí lácteos",
            "No puede consumir ningún producto animal ni derivado",
            "Solo evita el gluten",
            "Solo evita el azúcar",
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
      questions: [
        {
          text: "Which of these is NOT a bread type we carry?",
          choices: [
            "French",
            "Ciabatta",
            "Brioche",
            "Wheat",
          ],
          correctIndex: 2,
        },
        {
          text: "What is the proper action when a guest informs you of an allergy?",
          choices: [
            "Let your kitchen manager know",
            "Write a note on the ticket",
            "Double check modifications were followed accurately",
            "Press the *ALLERGY* button when modifying the order",
            "All of the above",
          ],
          correctIndex: 4,
        },
        {
          text: "Which of our Smoothies is Dairy Free without modifying?",
          choices: [
            "Incredible Hulk",
            "Acai Berry Smoothie",
            "Green Smoothie",
            "Wilshire Smoothie",
          ],
          correctIndex: 2,
        },
        {
          text: "Which of these is NOT a tortilla type we carry?",
          choices: [
            "Whole Wheat",
            "Tomato Basil",
            "Flour",
            "Spinach",
          ],
          correctIndex: 1,
        },
        {
          text: "Which of these is NOT offered as a side for an entree?",
          choices: [
            "Fries",
            "Kettle Chips",
            "Onion Rings",
            "Breakfast Potato",
          ],
          correctIndex: 2,
        },
        {
          text: "Which of these is NOT in a Smoked Turkey & Avocado?",
          choices: [
            "Turkey",
            "Swiss Cheese",
            "Cheddar Cheese",
            "Avocado",
          ],
          correctIndex: 2,
        },
        {
          text: "Which of these is NOT in a Protein Lovers Scramble?",
          choices: [
            "Egg",
            "Bacon",
            "Goat Cheese",
            "Chicken",
          ],
          correctIndex: 2,
        },
      ],
    },
    {
      questions: [
        {
          text: "¿Cuál de estos NO es un tipo de pan que tenemos?",
          choices: [
            "Francés",
            "Ciabatta",
            "Brioche",
            "Trigo",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Cuál es la acción correcta cuando un huésped te informa de una alergia?",
          choices: [
            "Avisarle a tu gerente de cocina",
            "Escribir una nota en el ticket",
            "Verificar que las modificaciones se hayan seguido correctamente",
            "Presionar el botón *ALLERGY* al modificar el pedido",
            "Todas las anteriores",
          ],
          correctIndex: 4,
        },
        {
          text: "¿Cuál de nuestros Smoothies es Sin Lácteos sin modificarlo?",
          choices: [
            "Incredible Hulk",
            "Acai Berry Smoothie",
            "Green Smoothie",
            "Wilshire Smoothie",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Cuál de estas NO es una tortilla que tenemos?",
          choices: [
            "Trigo Integral",
            "Tomate y Albahaca",
            "Harina",
            "Espinaca",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Cuál de estos NO se ofrece como guarnición para un platillo principal?",
          choices: [
            "Papas Fritas",
            "Kettle Chips",
            "Aros de Cebolla",
            "Papas de Desayuno",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Cuál de estos NO está en un Smoked Turkey & Avocado?",
          choices: [
            "Pavo",
            "Queso Suizo",
            "Queso Cheddar",
            "Aguacate",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Cuál de estos NO está en un Protein Lovers Scramble?",
          choices: [
            "Huevo",
            "Tocino",
            "Queso de Cabra",
            "Pollo",
          ],
          correctIndex: 2,
        },
      ],
    }
  );

  await upsertModule(
    "POS & Preferred Guest",
    "FOH",
    {
      readingContent: `POS & Preferred Guest Training

By the end of your fourth day as part of the Rachel's Kitchen Team, you should be familiar with the following:

- Taking orders in person and on the phone
- How to redeem Preferred Guest Points
- How to sign up guests for a Preferred Guest Account
- How to load gift cards

At the start of your shift the Manager on Duty will guide you through use of the POS. This is where you will spend most of your day. You will eventually be left to take orders on your own, but don't be afraid to ask questions or ask for help. It's the best way to learn!

During slower periods you may be pulled aside or relieved from the POS to assist in other areas, like taking food out to tables, doing lobby checks, or making a juice or smoothie.

Take-Out Orders

Take-Out orders can be taken in many different ways:
- To-Go: Order is taken in store
- Pick-Up: Order is placed over the phone to be picked up by the guest
- Online Pick-Up: Order is placed on our website to be picked up by the guest
- Online Delivery: Order is placed on our website to be picked up by a 3rd party
- Rails: All other 3rd party orders go through Rails; Doordash, Uber Eats and others. These ae usually picked up by 3rd party drivers but can also be guest Pick-Up.

If you need to find a Pick-Up Order that still needs to be paid for, press "All Checks" at the top right of the screen and go to the "Open Orders" tab.

Dining Options

One of the most used functions when taking orders will be the "Dining Option" button. This is where you can change from "Eat In", "Take Out", "Pick Up" and others. If you forget to change to the correct "Dining Option", notify the kitchen and write the correct option on the ticket.

Discounts, Voids and Comps

Below are the ways to discount or void an order or item

Press Discount to apply discounts to a single item or the whole check.

Or

Select the item(s) on the check and press Discount.

Discounts, Voids and Comps
continued

Step 1: To Void an Item, select it from the left hand screen

Step 2: Press the Void button on the top right

Step 3: Finally, select the reason for the Void

When you begin taking orders, don't forget to smile and be friendly. You are the first representation of the Rachel's Kitchen brand that our guests will see, make a good impression!

Before checking out a guest, ask "Do you have a Preferred Guest Account?"

If the answer is no, follow up with
"Would you like to sign up for an account?"

Refunds

Processing refunds is a multi-step process; voiding payment, then voiding the order

Step 1: Locate the order you wish to refund and select "Update Check"

Step 2: Confirm you wish to "Edit Check"

Step 3: Press the three drop menu buttons on the top right of the order and select "Void Order"

Step 4: Make sure the payment is highlighted, then select "Void"

Step 5: Confirm by selecting "Process Void"

Step 6: Select the drop menu at the top right of the order and select Void to close out the refunded order

Preferred Guest Program

With our Preferred Guest Program guests can earn points for every order they place, receive exclusive offers, and redeem rewards. One point is earned for every dollar spent and points expire after 6 months of inactivity.

50 Point Redemption — ANY MEDIUM DRINK
Includes Coffee, Soda, Tea or Fresh Lemonade

100 Point Redemption — Any Bakery Good
Includes Cookie or Dessert Bar

150 Point Redemption — Any Fresh Juice or Smoothie
Includes any Medium Juice or Smoothie
Up To $8

300 Point Redemption — Any Entree
Includes any Entree or Kids Meal
Up To $18

Preferred Guest Program

It's very simple to add a guests points for their order. To learn how, follow the step by step instructions below.

Step 1: Select Rewards

Step 2: Look Up Customer

Step 3: Select "Look Up" and enter phone number

Step 4: Select Account

Step 5: Select rewards if the guest chooses to redeem

Preferred Guest Program

If a guest does not have an existing account but would like to register, the steps are the exact same as adding an account to an order. At the end, instead of selecting an existing account, you'll select the one created.

How To Read Tickets

When adding extras of an ingredient, they will appear as pictured. Each item shown below the original menu item is considered an extra.

Pictured left is a ticket with extra items. The Chinese Salad already comes with Chinese Dressing and Grilled Chicken, so we would read this as:
1 Chinese Salad, Extra Dressing, Extra Grilled Chicken

This ticket would be read as:
1 Chinese Chicken Salad, 2 Extra Dressings, Extra Grilled Chicken

Closing Procedure

1. Open the POS menu screen and select
"Cash Drawers"

2. Press "Close" on the POS you're using, make sure it's the correct one.

3. Count each bill and coin and enter each count for the total amount in the till.
That includes starting cash and cash received throughout the day.
The total amount should reflect the
Expected Balance

Closing Procedure
Continued

4. Once all coins and cash are counted , press "Done Counting".

5. Close Drawer

6. Return to the main POS menu and select
"Close Out Day"

7. Follow the prompts for each step if necessary. Then:

- Capture Manually
- Print Report
- End Day`,
      questions: [
        {
          text: "How many points do you need to redeem a Bakery Item?",
          choices: [
            "50",
            "100",
            "150",
            "75",
          ],
          correctIndex: 1,
        },
        {
          text: "What can you redeem for 150 points?",
          choices: [
            "Anything",
            "An Entree",
            "A Juice or Smoothie",
            "A Coffee",
          ],
          correctIndex: 2,
        },
        {
          text: "If a Guest would like to use points to pay for a Caesar Salad, how many do they need?",
          choices: [
            "200",
            "500",
            "300",
            "150",
          ],
          correctIndex: 2,
        },
      ],
    },
    {
      readingContent: `POS y Huésped Preferido

Al final de tu cuarto día como parte del equipo de Rachel's Kitchen, deberás estar familiarizado con lo siguiente:

- Tomar pedidos en persona y por teléfono
- Cómo canjear Puntos de Huésped Preferido
- Cómo inscribir huéspedes en una Cuenta de Huésped Preferido
- Cómo cargar tarjetas de regalo

Al inicio de tu turno, el Gerente en Turno te guiará en el uso del POS. Aquí es donde pasarás la mayor parte de tu día. Eventualmente tomarás pedidos por tu cuenta, pero no temas hacer preguntas o pedir ayuda. ¡Es la mejor forma de aprender!

Durante los periodos más tranquilos, es posible que te asignen a otras áreas, como llevar comida a las mesas, hacer revisiones del lobby, o preparar un jugo o smoothie.

Pedidos para Llevar

Los pedidos para llevar pueden tomarse de muchas formas distintas:
- To-Go: el pedido se toma en la tienda
- Pick-Up: el pedido se hace por teléfono para que el huésped lo recoja
- Online Pick-Up: el pedido se hace en nuestro sitio web para que el huésped lo recoja
- Online Delivery: el pedido se hace en nuestro sitio web para que lo recoja un tercero
- Rails: todos los demás pedidos de terceros pasan por Rails; DoorDash, Uber Eats y otros. Normalmente los recogen repartidores de terceros, pero también pueden ser Pick-Up del huésped.

Si necesitas encontrar un pedido Pick-Up que aún necesita pago, presiona "All Checks" en la esquina superior derecha de la pantalla y ve a la pestaña "Open Orders".

Opciones de Comida

Una de las funciones más usadas al tomar pedidos es el botón "Dining Option". Aquí es donde puedes cambiar entre "Eat In", "Take Out", "Pick Up" y otros. Si olvidas cambiar a la opción correcta, notifica a la cocina y escribe la opción correcta en el ticket.

Descuentos, Anulaciones y Cortesías

A continuación, las formas de aplicar un descuento o anular un pedido o artículo.

Presiona Discount para aplicar descuentos a un solo artículo o a toda la cuenta.

O

Selecciona el/los artículo(s) en la cuenta y presiona Discount.

Descuentos, Anulaciones y Cortesías
continuación

Paso 1: Para anular un artículo, selecciónalo desde la pantalla izquierda

Paso 2: Presiona el botón Void en la esquina superior derecha

Paso 3: Finalmente, selecciona la razón de la anulación

Cuando empieces a tomar pedidos, no olvides sonreír y ser amable. Eres la primera representación de la marca Rachel's Kitchen que verán nuestros huéspedes, ¡da una buena impresión!

Antes de cobrar a un huésped, pregunta "¿Tiene una Cuenta de Huésped Preferido?"

Si la respuesta es no, continúa con
"¿Le gustaría inscribirse en una cuenta?"

Reembolsos

Procesar un reembolso es un proceso de varios pasos: anular el pago, y luego anular el pedido

Paso 1: Localiza el pedido que deseas reembolsar y selecciona "Update Check"

Paso 2: Confirma que deseas "Edit Check"

Paso 3: Presiona el menú de tres puntos en la esquina superior derecha del pedido y selecciona "Void Order"

Paso 4: Asegúrate de que el pago esté resaltado, luego selecciona "Void"

Paso 5: Confirma seleccionando "Process Void"

Paso 6: Selecciona el menú desplegable en la esquina superior derecha del pedido y selecciona Void para cerrar el pedido reembolsado

Programa de Huésped Preferido

Con nuestro Programa de Huésped Preferido, los huéspedes pueden ganar puntos por cada pedido que realicen, recibir ofertas exclusivas, y canjear recompensas. Se gana un punto por cada dólar gastado, y los puntos expiran después de 6 meses de inactividad.

Canje de 50 Puntos — CUALQUIER BEBIDA MEDIANA
Incluye Café, Soda, Té o Limonada Fresca

Canje de 100 Puntos — Cualquier Producto de Panadería
Incluye Galleta o Barra de Postre

Canje de 150 Puntos — Cualquier Jugo Fresco o Smoothie
Incluye cualquier Jugo o Smoothie Mediano
Hasta $8

Canje de 300 Puntos — Cualquier Platillo Principal
Incluye cualquier Platillo Principal o Platillo Infantil
Hasta $18

Programa de Huésped Preferido

Es muy sencillo agregar los puntos de un huésped a su pedido. Para aprender cómo, sigue las instrucciones paso a paso a continuación.

Paso 1: Selecciona Rewards

Paso 2: Busca al cliente

Paso 3: Selecciona "Look Up" e ingresa el número de teléfono

Paso 4: Selecciona la cuenta

Paso 5: Selecciona rewards si el huésped desea canjear

Programa de Huésped Preferido

Si un huésped no tiene una cuenta existente pero desea registrarse, los pasos son exactamente los mismos que para agregar una cuenta a un pedido. Al final, en lugar de seleccionar una cuenta existente, seleccionarás la que acabas de crear.

Cómo Leer Tickets

Cuando se agregan extras de un ingrediente, aparecerán como se muestra. Cada artículo que aparece debajo del artículo original del menú se considera un extra.

A la izquierda se muestra un ticket con artículos extra. La Chinese Salad ya viene con Chinese Dressing y Grilled Chicken, así que lo leeríamos como:
1 Chinese Salad, Extra Dressing, Extra Grilled Chicken

Este ticket se leería como:
1 Chinese Chicken Salad, 2 Extra Dressings, Extra Grilled Chicken

Procedimiento de Cierre

1. Abre el menú del POS y selecciona
"Cash Drawers"

2. Presiona "Close" en el POS que estás usando, asegúrate de que sea el correcto.

3. Cuenta cada billete y moneda e ingresa el conteo total de la caja.
Esto incluye el efectivo inicial y el efectivo recibido durante el día.
El monto total debe coincidir con el
Expected Balance

Procedimiento de Cierre
Continuación

4. Una vez contadas todas las monedas y billetes, presiona "Done Counting".

5. Close Drawer

6. Regresa al menú principal del POS y selecciona
"Close Out Day"

7. Sigue las indicaciones para cada paso si es necesario. Luego:

- Capture Manually
- Print Report
- End Day`,
      questions: [
        {
          text: "¿Cuántos puntos necesitas para canjear un producto de panadería?",
          choices: [
            "50",
            "100",
            "150",
            "75",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué puedes canjear por 150 puntos?",
          choices: [
            "Cualquier cosa",
            "Un platillo principal",
            "Un jugo o smoothie",
            "Un café",
          ],
          correctIndex: 2,
        },
        {
          text: "Si un huésped quiere usar puntos para pagar una Ensalada César, ¿cuántos necesita?",
          choices: [
            "200",
            "500",
            "300",
            "150",
          ],
          correctIndex: 2,
        },
      ],
    }
  );

  await upsertModule(
    "Training BOH",
    "BOH Manager",
    {
      questions: [
        {
          text: "How long must a sick team member be symptom-free (without medicine) before returning to work?",
          choices: [
            "12 hours",
            "24 hours",
            "48 hours",
            "72 hours",
          ],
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
          choices: [
            "50 PPM",
            "100 PPM",
            "200 PPM",
            "500 PPM",
          ],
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
          choices: [
            "Date Code Genie",
            "A handwritten log",
            "Sticky notes",
            "No system is used",
          ],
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
      questions: [
        {
          text: "¿Cuántas horas debe estar un empleado enfermo libre de síntomas (sin medicina) antes de regresar a trabajar?",
          choices: [
            "12 horas",
            "24 horas",
            "48 horas",
            "72 horas",
          ],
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
          choices: [
            "50 PPM",
            "100 PPM",
            "200 PPM",
            "500 PPM",
          ],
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
          choices: [
            "Date Code Genie",
            "Un registro escrito a mano",
            "Notas adhesivas",
            "No se usa ningún sistema",
          ],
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
          choices: [
            "Bussing tables",
            "Making drinks at the smoothie station",
            "Answering the phone",
            "On break",
          ],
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
          choices: [
            "Email only",
            "Slack",
            "A phone tree",
            "Text messages only",
          ],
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
          choices: [
            "In the walk-in",
            "Below or behind the TV",
            "At the front register",
            "In the office",
          ],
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
          choices: [
            "Limpiando mesas",
            "Haciendo bebidas en la estación de smoothies",
            "Contestando el teléfono",
            "De descanso",
          ],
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
          choices: [
            "Solo correo electrónico",
            "Slack",
            "Un árbol telefónico",
            "Solo mensajes de texto",
          ],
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
          choices: [
            "En el walk-in",
            "Debajo o detrás de la TV",
            "En la caja registradora principal",
            "En la oficina",
          ],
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
      readingContent: `Your Role

A General Manager's role is to manage the day to day operations of a restaurant. Duties include (but are not limited to) hiring, training, managing team members, overseeing budget, quality control, ensuring compliance with health and safety policy and procedures, marketing and enforcing all company policies.

Hygiene in the Workplace

All team members are expected to appear clean and presentable at all times. This includes:

- Hair being properly and neatly restrained, no loose hairs or fly-aways
- Nails being kept short and clean
- Full clean uniform on: Rachel's Kitchen shirt, black pants, Rachel's Kitchen cap or visor and black non-slip shoes
- Ensure the team knows how often hands should be washed and for how long
All these guidelines must be followed

Food Safety

You must monitor food quality from all aspects at all times. Make sure you see your team washing hands frequently, changing gloves when needed and keeping a clean workspace. Always check temperatures and keep an eye on portions, cook times and plating. Communicate with your team if any adjustments need to be made.

The same standards apply to the entire team. Whether making juices & smoothies or running food, everyone must follow the same guidelines.

Training

Training is not over once someone is past their first few weeks. Occasionally you may have to retrain someone on something they're struggling with even if they've been on the team for a long time.

For example, a team member who's been working for 2 years now is making too much when blending smoothies. This team member needs to be reminded and retrained on measurements and recipes for all smoothies until they can make the correct amount consistently again. If a team member gets into the habit of leaving foods in the fryer unattended often, or leaves them in for too long resulting in overcooked foods, they need to be retrained and taught how to manage their time while food is cooking.

Training can also be smaller details; like a team member needing to be a little faster, more organized, or not as messy. Bring it to their attention, provide them with tips and let them know when they have visibly improved.
Be hands on when training and explain as thoroughly as possible. Don't just have the team refer to guides, do your best to teach through example!

Training your team to the best of your ability means you'll always have a great and dependable team to work with!

Scheduling & Labor

Scheduling is an important duty for several reasons. Being in control of the schedule helps with making sure you can set solid team during busier hours and helps you manage labor. Labor is expected to be kept below 28%. In order to achieve this consider how many people are truly needed for one shift.

Example:
If 4 people are needed for a morning shift and closing shift, consider scheduling 3 people for each shift, and a mid-shift. Rather than have 8 people scheduled you would have brought it down to 7. If you're there to help the team, someone could come in later or end their shift early to minimize total hours.

Division of Time

Being General Manager, there are several things for you to keep an eye on so it's important to manage your time well. The easiest way to be able to monitor your team and look over everything is to split your time. Ideally, it should be split this way:

70% of your time should be spent on day-to-day operations. This includes working all stations and tasks.

- Salad & Grain Bowl Station
- Sandwich & Wrap Station
- Juice & Smoothie Station
- Coffees
- Drive Through
- Register
- Prep
- Dishes
- Inventory Management

10% of your time should be spent on paperwork, and the other 20% should be spent on marketing.

Time spent working with your teams will help you see first hand who needs help in what areas.

Marketing

Something that has helped every single one of our Rachel's Kitchen locations is in person marketing. Marketing is an excellent way to bring in more business. Something as simple as going to an office or other business nearby, introducing yourself, offering samples and having a short conversation could bring more people into your store. On occasion this even creates new regular customers!

Marketing won't only help regular sales, it also provides the opportunity to find new catering customers. reach out to people in your area, become well known and help your store become a staple in your community!

Slack

Slack is the app used by corporate (RDR) for ongoing communication with all locations. You'll receive messages about seasonal specials, guest promotions, online store reviews and more. These messages are location specific and require your attention and involvement.

Forms

Below are the forms available to you in the Kiwi Library

- Employee Warning Form
A write up form to keep record of warnings and consequences
- Reference Check Form
A form to send to an applicant's previous employer
- Employee Performance Review
For thoroughly evaluating a team members work performance and knowledge

- Termination Report
To keep record of terminations

Corrections
What to do if :

Freezer Stops Working
Keep the door closed as often as possible. Place bags of ice inside and if possible keep smaller amounts of berries and yogurt inside. Immediately contact someone to repair it.

Menu Boards Stop Working

- Try reconnecting to the WIFI.

- If that isn't an option the next step is to disconnect the JBC box, placed either below or behind the TV. Wait 60 seconds then plug it back in.

- Switch the power cord with one from a working screen. If it works, you need to replace the power cord.

- Switch the HDMI with one from a working screen. If it works, you need to replace the HDMI cord.

- If none of the above work after testing them all, please contact corporate.

Smoothie Station Stops Working
If the smoothie station can no longer hold foods at 41 degrees or less, bring everything down to half stocked- half the amount of bags and containers filled half way. Place ice wherever space has been made available and try to keep the door and top cover closed as often as possible. Immediately contact someone to repair it.`,
      questions: [
        {
          text: "What percentage should labor be kept below?",
          choices: [
            "15%",
            "22%",
            "28%",
            "35%",
          ],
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
          choices: [
            "Incident Report",
            "Reference Check Form",
            "Termination Report",
            "Employee Status Change",
          ],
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
          choices: [
            "Slack",
            "Text message only",
            "A printed newsletter",
            "Phone calls only",
          ],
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
      readingContent: `Tu Rol

El rol de un Gerente General es manejar las operaciones diarias de un restaurante. Las responsabilidades incluyen (pero no se limitan a) contratación, capacitación, manejo de miembros del equipo, supervisión del presupuesto, control de calidad, asegurar el cumplimiento de las políticas y procedimientos de salud y seguridad, mercadeo y hacer cumplir todas las políticas de la empresa.

Higiene en el Lugar de Trabajo

Se espera que todos los miembros del equipo se vean limpios y presentables en todo momento. Esto incluye:

- Cabello debidamente y pulcramente sujeto, sin mechones sueltos
- Uñas cortas y limpias
- Uniforme completo y limpio: camisa de Rachel's Kitchen, pantalón negro, gorra o visera de Rachel's Kitchen, y zapatos negros antideslizantes
- Asegurarse de que el equipo sepa con qué frecuencia deben lavarse las manos y por cuánto tiempo
Todas estas pautas deben seguirse

Seguridad Alimenticia

Debes supervisar la calidad de los alimentos desde todos los aspectos en todo momento. Asegúrate de ver a tu equipo lavarse las manos frecuentemente, cambiar guantes cuando sea necesario y mantener un espacio de trabajo limpio. Siempre revisa las temperaturas y vigila las porciones, los tiempos de cocción y el emplatado. Comunícate con tu equipo si se necesita hacer algún ajuste.

Los mismos estándares aplican para todo el equipo. Ya sea preparando jugos y smoothies o llevando comida, todos deben seguir las mismas pautas.

Capacitación

La capacitación no termina una vez que alguien pasa sus primeras semanas. Ocasionalmente tendrás que volver a capacitar a alguien en algo con lo que tiene dificultades, incluso si lleva mucho tiempo en el equipo.

Por ejemplo, un miembro del equipo que lleva 2 años trabajando está preparando demasiada cantidad al licuar smoothies. Este miembro del equipo necesita que se le recuerde y se le vuelva a capacitar en medidas y recetas para todos los smoothies hasta que pueda hacer la cantidad correcta de manera consistente. Si un miembro del equipo adquiere el hábito de dejar comida desatendida en la freidora con frecuencia, o la deja demasiado tiempo resultando en comida sobrecocida, necesita ser recapacitado y enseñado a manejar su tiempo mientras la comida se cocina.

La capacitación también puede ser sobre detalles más pequeños; como que un miembro del equipo necesite ser un poco más rápido, más organizado, o menos desordenado. Hazlo notar, dale consejos y hazle saber cuando haya mejorado visiblemente.
Sé práctico al capacitar y explica con la mayor claridad posible. No solo hagas que el equipo consulte las guías, haz tu mejor esfuerzo por enseñar con el ejemplo.

Capacitar a tu equipo lo mejor posible significa que siempre tendrás un equipo excelente y confiable con quien trabajar.

Horarios y Mano de Obra

Hacer los horarios es una responsabilidad importante por varias razones. Tener control del horario ayuda a asegurar un equipo sólido durante las horas más ocupadas y te ayuda a manejar la mano de obra. Se espera que la mano de obra se mantenga por debajo del 28%. Para lograrlo, considera cuántas personas realmente se necesitan para un turno.

Ejemplo:
Si se necesitan 4 personas para el turno de la mañana y el turno de cierre, considera programar 3 personas por turno y un turno intermedio. En lugar de tener 8 personas programadas, lo habrías reducido a 7. Si estás ahí para ayudar al equipo, alguien podría llegar más tarde o terminar su turno antes para minimizar el total de horas.

División del Tiempo

Como Gerente General, hay varias cosas que debes vigilar, así que es importante manejar bien tu tiempo. La forma más fácil de poder supervisar a tu equipo y revisar todo es dividiendo tu tiempo. Idealmente, debería dividirse así:

El 70% de tu tiempo debe dedicarse a las operaciones del día a día. Esto incluye trabajar en todas las estaciones y tareas.

- Estación de Ensaladas y Grain Bowls
- Estación de Sándwiches y Wraps
- Estación de Jugos y Smoothies
- Cafés
- Drive Through
- Caja Registradora
- Prep
- Platos
- Manejo de Inventario

El 10% de tu tiempo debe dedicarse a papeleo, y el otro 20% debe dedicarse a mercadeo.

El tiempo trabajando con tus equipos te ayudará a ver de primera mano quién necesita ayuda en qué áreas.

Mercadeo

Algo que ha ayudado a cada una de nuestras ubicaciones de Rachel's Kitchen es el mercadeo en persona. El mercadeo es una excelente forma de atraer más negocio. Algo tan simple como ir a una oficina u otro negocio cercano, presentarte, ofrecer muestras y tener una breve conversación podría traer más personas a tu tienda. ¡En ocasiones esto incluso crea nuevos clientes habituales!

El mercadeo no solo ayuda a las ventas regulares, también brinda la oportunidad de encontrar nuevos clientes de catering. Acércate a las personas en tu área, date a conocer y ayuda a que tu tienda se convierta en un referente en tu comunidad.

Slack

Slack es la aplicación que usa corporativo (RDR) para la comunicación continua con todas las ubicaciones. Recibirás mensajes sobre especiales de temporada, promociones para huéspedes, reseñas de la tienda en línea y más. Estos mensajes son específicos de cada ubicación y requieren tu atención e involucramiento.

Formularios

A continuación, los formularios disponibles para ti en la Biblioteca de Kiwi

- Formulario de Advertencia al Empleado
Un formulario de amonestación para llevar registro de advertencias y consecuencias
- Formulario de Verificación de Referencias
Un formulario para enviar al empleador anterior de un solicitante
- Evaluación de Desempeño del Empleado
Para evaluar a fondo el desempeño laboral y conocimiento de un miembro del equipo

- Reporte de Terminación
Para llevar registro de las terminaciones

Correcciones
Qué hacer si:

El Congelador Deja de Funcionar
Mantén la puerta cerrada tanto como sea posible. Coloca bolsas de hielo adentro y, si es posible, mantén cantidades más pequeñas de moras y yogur adentro. Contacta de inmediato a alguien para repararlo.

Los Menús Digitales Dejan de Funcionar

- Intenta reconectarte al WIFI.

- Si esa no es una opción, el siguiente paso es desconectar la caja JBC, ubicada debajo o detrás de la pantalla. Espera 60 segundos y vuelve a conectarla.

- Cambia el cable de corriente por uno de una pantalla que funcione. Si funciona, necesitas reemplazar el cable de corriente.

- Cambia el cable HDMI por uno de una pantalla que funcione. Si funciona, necesitas reemplazar el cable HDMI.

- Si nada de lo anterior funciona después de probarlo todo, por favor contacta a corporativo.

La Estación de Smoothies Deja de Funcionar
Si la estación de smoothies ya no puede mantener los alimentos a 41 grados o menos, reduce todo a la mitad: la mitad de las bolsas y contenedores llenos hasta la mitad. Coloca hielo donde haya espacio disponible y trata de mantener la puerta y la cubierta superior cerradas tanto como sea posible. Contacta de inmediato a alguien para repararlo.`,
      questions: [
        {
          text: "¿Por debajo de qué porcentaje se debe mantener la mano de obra?",
          choices: [
            "15%",
            "22%",
            "28%",
            "35%",
          ],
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
          choices: [
            "Reporte de Incidente",
            "Formulario de Verificación de Referencias",
            "Reporte de Terminación",
            "Cambio de Estatus del Empleado",
          ],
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
          choices: [
            "Slack",
            "Solo mensaje de texto",
            "Un boletín impreso",
            "Solo llamadas telefónicas",
          ],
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
      readingContent: `What is EZ Cater?

EZ Cater is a 3rd party platform used to place and manage catering orders.
EZ Cater can be used to Accept Orders, View and Update Ongoing Deliveries for our Guests.

To manage these orders, you must go to ezmanage.ezcater,com or download the EZManage app.

Once signed in you'll be able to view and manage your locations caterings.

Receiving & Accepting Orders

When an order is requested from your store you'll receive a Text, Push Notification or Email.

Orders that are accepted within 15 minutes of being received help boost your store in the search rankings, allowing more potential guests to see your store.

Once accepted you'll be able to assign a driver for the delivery and create a PDF fo the order for your team.

Entering Orders

Review Your Order
It's best to keep the order open when entering into the POS to avoid any errors.

Once you've entered the order into your POS, compare to ensure items, item count and any extra notes are all accurate.

Discounts & Fees

Always make sure to apply the EZ Cater Discount to the entire order, not by item

Remember to add the corresponding Delivery Fee to the order as well

Step 1: Select Service Charge under the Actions Panel

Step 2: Add the appropriate Delivery Fee

Charging & Tips

After following the previous steps; confirming the order is correct and adding all necessary discounts and fees, select "EZ Cater Payment" on the Payment Screen

After EZ Cater Payment is selected, the screen will show a tip prompt.
If a tip was added to the EZ Cater order, this is where you can add it

Enter the tip amount on the Customer Facing screen

Assigning a Driver

You can assign your own in-house drivers to EZ Cater orders in several ways. All assignments should be made before the driver leaves the store so tracking and customer updates work correctly

Drivers can view and accept orders through a text link, scanning the QR Code on the order sheet, or logging in on the Driver app

From there, drivers assigned must provide delivery updates
Start Delivery
Delivery Complete

These updates affect your location's EZ Cater Stats

EZ Cater Stats

EZ Cater tracks certain Operational Metrics for every location. These metrics are calculated on a rolling 90 day basis and give you a current view of how reliably you’re serving EZ Cater customers and how you compare to EZ Cater standards.

Stores who meet the metric standards become Reliability Rockstars.

Reliability Rockstar status elevates your search ranking, helping you to land higher in search results. Customers are more likely to click, order, and reorder from locations they see as highly dependable.

There stats will be reviewed in your Operations Review with the RDR Team

Delivery Updates
Delivery Updates are made by the driver at the start and end of a delivery. A driver's updates affect both the On Time Delivery stat and the Delivery Tracking stat.

On Time Acceptance
On Time Acceptance is the percentage of orders accepted within a certain window of time. This metric is measured only during your operating hours. If an order is placed after hours, the acceptance window will begin when you open the next day.

- Orders placed more than 24 hours in advance: 4 hour acceptance window
- Orders placed less than 24 hours in advance: 30 minute acceptance window`,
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
          choices: [
            "5 minutes",
            "15 minutes",
            "30 minutes",
            "60 minutes",
          ],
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
          choices: [
            "Gold Member",
            "Reliability Rockstar",
            "Top Tier",
            "Preferred Partner",
          ],
          correctIndex: 1,
        },
        {
          text: "What's the acceptance window for an order placed less than 24 hours in advance?",
          choices: [
            "4 hours",
            "2 hours",
            "30 minutes",
            "10 minutes",
          ],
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
      readingContent: `¿Qué es EZ Cater?

EZ Cater es una plataforma de terceros usada para colocar y manejar pedidos de catering.
EZ Cater se puede usar para Aceptar Pedidos, Ver y Actualizar las Entregas en Curso de nuestros Huéspedes.

Para manejar estos pedidos, debes ir a ezmanage.ezcater.com o descargar la aplicación EZManage.

Una vez que inicies sesión, podrás ver y manejar los catering de tu ubicación.

Recibir y Aceptar Pedidos

Cuando se solicita un pedido desde tu tienda, recibirás un Texto, Notificación Push o Correo Electrónico.

Los pedidos aceptados dentro de 15 minutos de ser recibidos ayudan a mejorar la posición de tu tienda en los resultados de búsqueda, permitiendo que más huéspedes potenciales vean tu tienda.

Una vez aceptado, podrás asignar un conductor para la entrega y crear un PDF del pedido para tu equipo.

Ingresar Pedidos

Revisa Tu Pedido
Es mejor mantener el pedido abierto al ingresarlo en el POS para evitar errores.

Una vez que hayas ingresado el pedido en tu POS, compáralo para asegurarte de que los artículos, la cantidad de artículos y cualquier nota adicional sean precisos.

Descuentos y Cargos

Siempre asegúrate de aplicar el Descuento de EZ Cater a todo el pedido, no por artículo

Recuerda agregar el Cargo de Entrega correspondiente al pedido también

Paso 1: Selecciona Service Charge bajo el Panel de Acciones

Paso 2: Agrega el Cargo de Entrega apropiado

Cobros y Propinas

Después de seguir los pasos anteriores; confirmando que el pedido es correcto y agregando todos los descuentos y cargos necesarios, selecciona "EZ Cater Payment" en la Pantalla de Pago

Después de seleccionar EZ Cater Payment, la pantalla mostrará una solicitud de propina.
Si se agregó una propina al pedido de EZ Cater, aquí es donde puedes agregarla

Ingresa el monto de la propina en la pantalla orientada al cliente

Asignar un Conductor

Puedes asignar a tus propios conductores internos a los pedidos de EZ Cater de varias maneras. Todas las asignaciones deben hacerse antes de que el conductor salga de la tienda para que el rastreo y las actualizaciones al cliente funcionen correctamente

Los conductores pueden ver y aceptar pedidos a través de un enlace de texto, escaneando el Código QR en la hoja del pedido, o iniciando sesión en la aplicación Driver

A partir de ahí, los conductores asignados deben proporcionar actualizaciones de entrega
Start Delivery
Delivery Complete

Estas actualizaciones afectan las Estadísticas de EZ Cater de tu ubicación

Estadísticas de EZ Cater

EZ Cater rastrea ciertas métricas operativas para cada ubicación. Estas métricas se calculan sobre una base continua de 90 días y te dan una vista actual de qué tan confiablemente estás sirviendo a los clientes de EZ Cater y cómo te comparas con los estándares de EZ Cater.

Las tiendas que cumplen con los estándares de las métricas se convierten en Reliability Rockstars.

El estatus de Reliability Rockstar eleva tu posición en búsquedas, ayudándote a aparecer más arriba en los resultados. Es más probable que los clientes hagan clic, pidan y vuelvan a pedir de ubicaciones que ven como altamente confiables.

Estas estadísticas se revisarán en tu Revisión de Operaciones con el equipo de RDR

Actualizaciones de Entrega
Las Actualizaciones de Entrega las hace el conductor al inicio y fin de una entrega. Las actualizaciones de un conductor afectan tanto la estadística de Entrega a Tiempo como la de Rastreo de Entrega.

Aceptación a Tiempo
La Aceptación a Tiempo es el porcentaje de pedidos aceptados dentro de una ventana de tiempo determinada. Esta métrica se mide únicamente durante tu horario de operación. Si un pedido se coloca fuera de horario, la ventana de aceptación comenzará cuando abras al día siguiente.

- Pedidos colocados con más de 24 horas de anticipación: ventana de aceptación de 4 horas
- Pedidos colocados con menos de 24 horas de anticipación: ventana de aceptación de 30 minutos`,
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
          choices: [
            "5 minutos",
            "15 minutos",
            "30 minutos",
            "60 minutos",
          ],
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
          choices: [
            "Miembro Dorado",
            "Reliability Rockstar",
            "Nivel Superior",
            "Socio Preferido",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Cuál es la ventana de aceptación para un pedido colocado con menos de 24 horas de anticipación?",
          choices: [
            "4 horas",
            "2 horas",
            "30 minutos",
            "10 minutos",
          ],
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

  await upsertModule(
    "Juices & Smoothies",
    "FOH",
    {
      readingContent: `Juice & Smoothie Procedure — how to set up your station, make juices and smoothies the right way, and keep everything clean.

Setting Up Your Station: Fill the utensil bucket with ice water, make sure all blenders and juice pitchers are on the station, and set a clean cutting board in its place. Containers on the smoothie and juice line should be changed and re-stocked in the evening.

Making Smoothies: Following the recipe for the appropriate size, ingredients must go in order: Juice/Milk, Non-Frozen Fruits/Items (Tofu/PB Cups), Non-Fat Frozen Yogurt (if applicable), Frozen Berries, then Ice. This order is crucial to avoid causing the blender to stall or jam.

Pour into the appropriate sized cup and close with a Dome Lid. Make sure the cup is clean, then hand it to the guest or place in the freezer for Pick-Up.

Making Juices: Following the recipe for the appropriate size, ingredients must go in a specific order. In any juice with beets, the beets must go in first to preserve their color. Lemon and ginger should be placed right above the first ingredient and juiced together, otherwise the small ingredients may fly out of the juicer. Carrot and cucumber must go last, as they produce the most juice — this helps ensure the correct amount of juice is made.

Pour into the appropriate sized cup and close with a Flat Lid. Make sure the cup is clean, then hand it to the guest or place in the fridge for Pick-Up.

Straws & 3rd Party Orders: Medium (16 oz) gets a 7.75in straw. Large (24 oz) gets a 10.25in giant straw. Medium & Large smoothies with protein powder also get the 10.25in giant straw. Tear the wrapper off the straw leaving at least 1 inch of paper at the top, to keep from touching the straw directly.

Cleaning the Station: Juicers should be taken back to be washed every 4 hours. The cutting board and surrounding area should be kept clean at all times — wipe down with a clean sanitized rag between uses, and never use chemicals on the cutting board. Utensils and cutting boards must be changed out every 4 hours. After the station is wiped down and utensils swapped, sweep the surrounding area, and always wash hands after cleaning.`,
      questions: [
        {
          text: "How many ingredients come in the Sweet Greens?",
          choices: [
            "8",
            "7",
            "9",
            "5",
          ],
          correctIndex: 1,
        },
        {
          text: "Which ingredient does not belong in the energizer?",
          choices: [
            "Beet",
            "Apple",
            "Carrot",
            "Spinach",
            "Lemon",
            "Ginger",
          ],
          correctIndex: 3,
        },
        {
          text: "How many ingredients does both the Watermelon and Carrot Juice each have?",
          choices: [
            "1",
            "2",
            "3",
            "4",
          ],
          correctIndex: 0,
        },
        {
          text: "Why should we add beet first when making juices?",
          choices: [
            "To taste better",
            "To preserve the color of the beets",
            "To clean the juicer",
            "To measure correct volume",
            "Beet shouldn't be added first",
          ],
          correctIndex: 1,
        },
        {
          text: "When should ginger and lemon be added to prevent it from flying out of the machine when juicing?",
          choices: [
            "First",
            "Last",
            "After the first ingredient",
            "As close to the middle as possible",
            "Don't use them",
          ],
          correctIndex: 2,
        },
        {
          text: "Which ingredient(s) should you juice last to have the correct volume measured?",
          choices: [
            "Apple & Beet",
            "Ginger & Lemon",
            "Carrot & Cucumber",
            "Spinach & Kale",
            "Celery",
          ],
          correctIndex: 2,
        },
        {
          text: "For a Create Your Own Juice, what is the correct portion sizing for each ingredient?",
          choices: [
            "1 oz",
            "Use an equal portion size of each ingredient",
            "Use the same portion size as other juices",
            "Eyeball each ingredient portion size",
          ],
          correctIndex: 2,
        },
        {
          text: "How often should the juicer be cleaned during normal usage?",
          choices: [
            "Every 6 hours",
            "At closing",
            "At opening",
            "Every 4 hours",
          ],
          correctIndex: 3,
        },
        {
          text: "Which ingredient does not belong in the Green Smoothie?",
          choices: [
            "Coconut Milk",
            "Non-Fat Frozen Yogurt",
            "Honey",
            "Spinach",
            "Pineapple",
            "Banana",
          ],
          correctIndex: 1,
        },
        {
          text: "Which ingredient does not belong in the Hawaiian Bliss?",
          choices: [
            "Pineapple Juice",
            "Pineapple",
            "Banana",
            "Peach",
            "Coconut",
            "Non-Fat Frozen Yogurt",
          ],
          correctIndex: 3,
        },
        {
          text: "What ingredient does not belong in the Sunrise Smoothie?",
          choices: [
            "Pineapple Juice",
            "Strawberry",
            "Banana",
            "Orange Juice",
            "Apple Juice",
          ],
          correctIndex: 0,
        },
      ],
    },
    {
      readingContent: `Procedimiento de Jugos y Smoothies — cómo preparar tu estación, hacer jugos y smoothies correctamente, y mantener todo limpio.

Preparando Tu Estación: Llena el balde de utensilios con agua helada, asegúrate de que todas las licuadoras y jarras de jugo estén en la estación, y coloca una tabla de cortar limpia en su lugar. Los contenedores en la línea de smoothies y jugos deben cambiarse y resurtirse por la noche.

Haciendo Smoothies: Siguiendo la receta para el tamaño correspondiente, los ingredientes deben ir en orden: Jugo/Leche, Frutas/Artículos No Congelados (Tofu/PB Cups), Yogur Congelado Sin Grasa (si aplica), Moras Congeladas, y luego Hielo. Este orden es crucial para evitar que la licuadora se atasque.

Sirve en el vaso del tamaño correspondiente y cierra con una Tapa Domo. Asegúrate de que el vaso esté limpio, luego entrégalo al huésped o colócalo en el congelador para Pick-Up.

Haciendo Jugos: Siguiendo la receta para el tamaño correspondiente, los ingredientes deben ir en un orden específico. En cualquier jugo con betabel, el betabel debe ir primero para preservar su color. El limón y el jengibre deben colocarse justo después del primer ingrediente y extraerse juntos, de lo contrario los ingredientes pequeños pueden salir volando del extractor. La zanahoria y el pepino deben ir al final, ya que producen más jugo — esto ayuda a asegurar que se haga la cantidad correcta de jugo.

Sirve en el vaso del tamaño correspondiente y cierra con una Tapa Plana. Asegúrate de que el vaso esté limpio, luego entrégalo al huésped o colócalo en el refrigerador para Pick-Up.

Popotes y Pedidos de Terceros: El tamaño Mediano (16 oz) lleva un popote de 7.75 pulgadas. El tamaño Grande (24 oz) lleva un popote gigante de 10.25 pulgadas. Los smoothies Medianos y Grandes con proteína en polvo también llevan el popote gigante de 10.25 pulgadas. Rasga la envoltura del popote dejando al menos 1 pulgada de papel en la parte superior, para evitar tocar el popote directamente.

Limpieza de la Estación: Los extractores de jugo deben llevarse a lavar cada 4 horas. La tabla de cortar y el área circundante deben mantenerse limpias en todo momento — límpiala con un paño limpio y sanitizado entre usos, y nunca uses químicos en la tabla de cortar. Los utensilios y tablas de cortar deben cambiarse cada 4 horas. Después de limpiar la estación y cambiar los utensilios, barre el área circundante, y siempre lávate las manos después de limpiar.`,
      questions: [
        {
          text: "¿Cuántos ingredientes lleva el Sweet Greens?",
          choices: [
            "8",
            "7",
            "9",
            "5",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué ingrediente no pertenece al Energizer?",
          choices: [
            "Betabel",
            "Manzana",
            "Zanahoria",
            "Espinaca",
            "Limón",
            "Jengibre",
          ],
          correctIndex: 3,
        },
        {
          text: "¿Cuántos ingredientes lleva cada uno, el Watermelon y el Carrot Juice?",
          choices: [
            "1",
            "2",
            "3",
            "4",
          ],
          correctIndex: 0,
        },
        {
          text: "¿Por qué debemos agregar el betabel primero al hacer jugos?",
          choices: [
            "Para que sepa mejor",
            "Para preservar el color del betabel",
            "Para limpiar el extractor",
            "Para medir el volumen correcto",
            "El betabel no debe agregarse primero",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Cuándo se deben agregar el jengibre y el limón para evitar que salgan volando de la máquina al extraer el jugo?",
          choices: [
            "Primero",
            "Al final",
            "Después del primer ingrediente",
            "Lo más cerca posible de la mitad",
            "No se deben usar",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Qué ingrediente(s) se deben extraer al final para medir el volumen correcto?",
          choices: [
            "Manzana y Betabel",
            "Jengibre y Limón",
            "Zanahoria y Pepino",
            "Espinaca y Kale",
            "Apio",
          ],
          correctIndex: 2,
        },
        {
          text: "Para Crea Tu Propio Jugo, ¿cuál es el tamaño de porción correcto para cada ingrediente?",
          choices: [
            "1 oz",
            "Usar una porción igual de cada ingrediente",
            "Usar el mismo tamaño de porción que otros jugos",
            "Calcular a ojo cada porción",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Con qué frecuencia se debe limpiar el extractor durante el uso normal?",
          choices: [
            "Cada 6 horas",
            "Al cerrar",
            "Al abrir",
            "Cada 4 horas",
          ],
          correctIndex: 3,
        },
        {
          text: "¿Qué ingrediente no pertenece al Green Smoothie?",
          choices: [
            "Leche de Coco",
            "Yogur Congelado Sin Grasa",
            "Miel",
            "Espinaca",
            "Piña",
            "Plátano",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Qué ingrediente no pertenece al Hawaiian Bliss?",
          choices: [
            "Jugo de Piña",
            "Piña",
            "Plátano",
            "Durazno",
            "Coco",
            "Yogur Congelado Sin Grasa",
          ],
          correctIndex: 3,
        },
        {
          text: "¿Qué ingrediente no pertenece al Sunrise Smoothie?",
          choices: [
            "Jugo de Piña",
            "Fresa",
            "Plátano",
            "Jugo de Naranja",
            "Jugo de Manzana",
          ],
          correctIndex: 0,
        },
      ],
    }
  );

  await upsertModule(
    "Recap",
    "FOH",
    {
      readingContent: `This is a cumulative review of everything covered across your FOH training so far — food safety, guest service, the menu, dietary restrictions, the POS, and juices & smoothies. Nothing new here, just a chance to show what's stuck.`,
      questions: [
        {
          text: "Sanitizer water should be changed every __ hours.",
          choices: [
            "3",
            "2",
            "4",
            "6",
          ],
          correctIndex: 2,
        },
        {
          text: "Which of the following is gluten free without modifying?",
          choices: [
            "Grilled Vegetable & Chicken Salad",
            "Chinese Chicken Salad",
            "Vegetarian Sandwich",
            "Chicken Caesar Wrap",
          ],
          correctIndex: 0,
        },
        {
          text: "What can 50 Preferred Guest points redeem?",
          choices: [
            "Medium Drink",
            "Large Drink",
            "Bakery Item",
            "Any Entree",
          ],
          correctIndex: 0,
        },
        {
          text: "Which ingredient is NOT in the Sweet Greens?",
          choices: [
            "Apple",
            "Kale",
            "Parsley",
            "Celery",
          ],
          correctIndex: 2,
        },
        {
          text: "How can we make our smoothies Dairy Free?",
          choices: [
            "No Frozen Non-Fat Yogurt",
            "Sub Coconut Milk",
            "Sub Almond Milk",
            "All of the above",
          ],
          correctIndex: 3,
        },
        {
          text: "How much Kale should go in a Large Create Your Own?",
          choices: [
            "4 leaves",
            "7 leaves",
            "5 leaves",
            "8 leaves",
          ],
          correctIndex: 2,
        },
        {
          text: "How often should you wash your hands?",
          choices: [
            "At the start of your shift",
            "After cleaning",
            "When changing stations",
            "Coming back from the bathroom",
            "After touching your face/hair",
            "All of the above",
          ],
          correctIndex: 5,
        },
        {
          text: "Which of these should you NOT have while working?",
          choices: [
            "A friendly approachable attitude",
            "Long nails",
            "Teamwork",
            "Good communication",
          ],
          correctIndex: 1,
        },
        {
          text: "After how many minutes should you follow up with a table/guest?",
          choices: [
            "5-7",
            "10",
            "You don't need to",
            "2-3",
          ],
          correctIndex: 3,
        },
        {
          text: "What should you do when a guest walks in?",
          choices: [
            "Wait for them to come to the register",
            "Welcome them with \"Hello, welcome to Rachel's Kitchen\"",
            "Smile and wave",
            "Welcome them with \"Hey, what's up\"",
          ],
          correctIndex: 1,
        },
        {
          text: "Why is the order of ingredients important for making a smoothie?",
          choices: [
            "The order changes the flavor",
            "It's not important",
            "It keeps the blender from stalling",
            "The order changes the color",
          ],
          correctIndex: 2,
        },
        {
          text: "What kind of rag do we use to clean tables?",
          choices: [
            "Any used rag from the kitchen",
            "A clean and properly sanitized rag",
            "A dry rag",
            "Any rag we can find",
          ],
          correctIndex: 1,
        },
        {
          text: "Can items be placed on the floor of the walk in?",
          choices: [
            "Yes",
            "No",
          ],
          correctIndex: 1,
        },
        {
          text: "When handing out a take out order, you should repeat the order back to the guest.",
          choices: [
            "True",
            "False",
          ],
          correctIndex: 0,
        },
        {
          text: "How do you clean out the juicer?",
          choices: [
            "Empty waste, run water through it",
            "Run water through the juicer until the water runs clear",
            "Empty waste, clear basket, take parts back to get washed, reassemble",
            "Empty waste, clear pulp from the basket",
          ],
          correctIndex: 2,
        },
        {
          text: "What kind of order is a \"Rails\" order?",
          choices: [
            "Placed on our website",
            "Placed on the phone",
            "A 3rd party order (e.g. DoorDash, Uber Eats)",
            "Placed in store",
          ],
          correctIndex: 2,
        },
        {
          text: "Hot food must be kept at or above __, and cold foods must be kept at or below __.",
          choices: [
            "140° F and 42° F",
            "150° F and 33° F",
            "135° F and 41° F",
            "145° F and 38° F",
          ],
          correctIndex: 2,
        },
      ],
    },
    {
      readingContent: `Este es un repaso acumulativo de todo lo cubierto en tu capacitación de FOH hasta ahora — seguridad alimenticia, servicio al cliente, el menú, restricciones alimenticias, el POS y jugos y smoothies. Nada nuevo aquí, solo una oportunidad de demostrar lo que se te quedó.`,
      questions: [
        {
          text: "El agua del sanitizante debe cambiarse cada __ horas.",
          choices: [
            "3",
            "2",
            "4",
            "6",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Cuál de los siguientes es sin gluten sin modificarlo?",
          choices: [
            "Grilled Vegetable & Chicken Salad",
            "Ensalada China de Pollo",
            "Sándwich Vegetariano",
            "Chicken Caesar Wrap",
          ],
          correctIndex: 0,
        },
        {
          text: "¿Qué se puede canjear con 50 puntos de Huésped Preferido?",
          choices: [
            "Bebida Mediana",
            "Bebida Grande",
            "Producto de Panadería",
            "Cualquier Platillo Principal",
          ],
          correctIndex: 0,
        },
        {
          text: "¿Qué ingrediente NO está en el Sweet Greens?",
          choices: [
            "Manzana",
            "Kale",
            "Perejil",
            "Apio",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Cómo podemos hacer nuestros smoothies Sin Lácteos?",
          choices: [
            "Sin Yogur Congelado Sin Grasa",
            "Sustituir con Leche de Coco",
            "Sustituir con Leche de Almendra",
            "Todas las anteriores",
          ],
          correctIndex: 3,
        },
        {
          text: "¿Cuánto Kale lleva un Create Your Own grande?",
          choices: [
            "4 hojas",
            "7 hojas",
            "5 hojas",
            "8 hojas",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Con qué frecuencia debes lavarte las manos?",
          choices: [
            "Al inicio de tu turno",
            "Después de limpiar",
            "Al cambiar de estación",
            "Al regresar del baño",
            "Después de tocarte la cara/cabello",
            "Todas las anteriores",
          ],
          correctIndex: 5,
        },
        {
          text: "¿Cuál de estos NO debes tener mientras trabajas?",
          choices: [
            "Una actitud amigable y accesible",
            "Uñas largas",
            "Trabajo en equipo",
            "Buena comunicación",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Después de cuántos minutos debes dar seguimiento a una mesa/huésped?",
          choices: [
            "5-7",
            "10",
            "No es necesario",
            "2-3",
          ],
          correctIndex: 3,
        },
        {
          text: "¿Qué debes hacer cuando un huésped entra?",
          choices: [
            "Esperar a que se acerque a la caja",
            "Darle la bienvenida con \"Hola, bienvenido a Rachel's Kitchen\"",
            "Sonreír y saludar con la mano",
            "Darle la bienvenida con \"Hey, ¿qué onda?\"",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Por qué es importante el orden de los ingredientes al hacer un smoothie?",
          choices: [
            "El orden cambia el sabor",
            "No es importante",
            "Evita que la licuadora se atasque",
            "El orden cambia el color",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Qué tipo de paño usamos para limpiar las mesas?",
          choices: [
            "Cualquier paño usado de la cocina",
            "Un paño limpio y debidamente sanitizado",
            "Un paño seco",
            "Cualquier paño que encontremos",
          ],
          correctIndex: 1,
        },
        {
          text: "¿Se pueden colocar artículos en el piso del walk-in?",
          choices: [
            "Sí",
            "No",
          ],
          correctIndex: 1,
        },
        {
          text: "Al entregar un pedido para llevar, debes repetirle el pedido al huésped.",
          choices: [
            "Verdadero",
            "Falso",
          ],
          correctIndex: 0,
        },
        {
          text: "¿Cómo se limpia el extractor de jugos?",
          choices: [
            "Vaciar los desechos, pasar agua por él",
            "Pasar agua por el extractor hasta que salga clara",
            "Vaciar los desechos, retirar la canasta, llevar las piezas para que las laven, volver a armarlo",
            "Vaciar los desechos, quitar la pulpa de la canasta",
          ],
          correctIndex: 2,
        },
        {
          text: "¿Qué tipo de pedido es un pedido \"Rails\"?",
          choices: [
            "Hecho en nuestro sitio web",
            "Hecho por teléfono",
            "Un pedido de un tercero (ej. DoorDash, Uber Eats)",
            "Hecho en la tienda",
          ],
          correctIndex: 2,
        },
        {
          text: "La comida caliente debe mantenerse a o por encima de __, y la comida fría debe mantenerse a o por debajo de __.",
          choices: [
            "140° F y 42° F",
            "150° F y 33° F",
            "135° F y 41° F",
            "145° F y 38° F",
          ],
          correctIndex: 2,
        },
      ],
    }
  );

  console.log("Seed complete.");
  console.log("Restaurants: Trails, Centennial");
  console.log("Admin login: kentasaki@rachelskitchen.com (PIN only set on first-time creation — see SEED_ADMIN_PIN)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
