// Adds the first questions of the day. Run with: npm run db:daily-questions
// A day that already has a question is left alone, so this is safe to re-run.
// It writes to whichever database DATABASE_URL points at.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const QUESTIONS = [
  {
    date: "2027-01-02",
    textEn: "A guest asks where the restroom is. What's the best way to help?",
    choicesEn: [
      "Show the way with an open hand gesture",
      "Point with one finger",
      "Tell them to look for the sign",
      "Ask them to wait for a manager"
    ],
    correctIndexEn: 0,
    textEs: "Un cliente pregunta dónde está el baño. ¿Cuál es la mejor manera de ayudar?",
    choicesEs: [
      "Mostrarle el camino con la mano abierta",
      "Señalar con un dedo",
      "Decirle que busque el letrero",
      "Pedirle que espere a un gerente"
    ],
    correctIndexEs: 0
  },
  {
    date: "2027-01-03",
    textEn: "Why do we add beet first when making juices?",
    choicesEn: [
      "It's the cheapest ingredient",
      "It makes the juice sweeter",
      "It cleans the juicer",
      "It helps preserve the beet color"
    ],
    correctIndexEn: 3,
    textEs: "¿Por qué agregamos primero la remolacha al hacer jugos?",
    choicesEs: [
      "Es el ingrediente más barato",
      "Hace el jugo más dulce",
      "Limpia el extractor",
      "Ayuda a conservar el color de la remolacha"
    ],
    correctIndexEs: 3
  },
  {
    date: "2027-01-04",
    textEn: "Cold food must be kept at or below what temperature?",
    choicesEn: [
      "32°F",
      "41°F",
      "50°F",
      "65°F"
    ],
    correctIndexEn: 1,
    textEs: "¿A qué temperatura o menos se deben mantener los alimentos fríos?",
    choicesEs: [
      "32°F",
      "41°F",
      "50°F",
      "65°F"
    ],
    correctIndexEs: 1
  },
  {
    date: "2027-01-05",
    textEn: "When possible, within how many rings should you answer the phone?",
    choicesEn: [
      "3 rings",
      "5 rings",
      "7 rings",
      "10 rings"
    ],
    correctIndexEn: 0,
    textEs: "Cuando sea posible, ¿en cuántos timbrazos debes contestar el teléfono?",
    choicesEs: [
      "3 timbrazos",
      "5 timbrazos",
      "7 timbrazos",
      "10 timbrazos"
    ],
    correctIndexEs: 0
  }
];

async function main() {
  const { count } = await prisma.dailyQuestion.createMany({
    data: QUESTIONS.map((q) => ({
      ...q,
      choicesEn: JSON.stringify(q.choicesEn),
      choicesEs: JSON.stringify(q.choicesEs),
    })),
    skipDuplicates: true,
  });
  console.log(`Added ${count} of ${QUESTIONS.length} daily questions.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
