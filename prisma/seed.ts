import { prisma } from "../lib/prisma";
import { QUOTES, type QuoteDifficulty } from "../lib/quotes";

const DIFFICULTY_MAP: Record<QuoteDifficulty, "EASY" | "MEDIUM" | "HARD"> = {
  easy: "EASY",
  medium: "MEDIUM",
  hard: "HARD",
};

async function main() {
  for (const quote of QUOTES) {
    await prisma.quote.upsert({
      where: { id: quote.id },
      update: {
        author: quote.author,
        source: quote.source,
        content: quote.content,
        difficulty: DIFFICULTY_MAP[quote.difficulty],
      },
      create: {
        id: quote.id,
        author: quote.author,
        source: quote.source,
        content: quote.content,
        difficulty: DIFFICULTY_MAP[quote.difficulty],
      },
    });
  }
  console.log(`Seeded ${QUOTES.length} citations.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
