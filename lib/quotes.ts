export type QuoteDifficulty = "easy" | "medium" | "hard";

export interface Quote {
  id: string;
  content: string;
  author: string;
  source: string;
  difficulty: QuoteDifficulty;
}

/**
 * Hard-coded French quotes for Milestone 1. All are public domain (authors
 * dead for well over 70 years) or anonymous proverbs, so there are no
 * licensing concerns. Straight apostrophes/quotes and plain hyphens are used
 * throughout so every character stays reachable on a standard AZERTY layout.
 */
export const QUOTES: Quote[] = [
  {
    id: "proverbe-1",
    content: "Petit à petit, l'oiseau fait son nid.",
    author: "Anonyme",
    source: "Proverbe français",
    difficulty: "easy",
  },
  {
    id: "proverbe-2",
    content: "Qui vole un oeuf vole un boeuf.",
    author: "Anonyme",
    source: "Proverbe français",
    difficulty: "easy",
  },
  {
    id: "proverbe-3",
    content: "L'habit ne fait pas le moine.",
    author: "Anonyme",
    source: "Proverbe français",
    difficulty: "easy",
  },
  {
    id: "descartes-1",
    content: "Je pense, donc je suis.",
    author: "René Descartes",
    source: "Le Discours de la méthode, 1637",
    difficulty: "easy",
  },
  {
    id: "proverbe-4",
    content: "Il ne faut jamais vendre la peau de l'ours avant de l'avoir tué.",
    author: "Anonyme",
    source: "Proverbe français",
    difficulty: "medium",
  },
  {
    id: "la-fontaine-1",
    content:
      "Maître corbeau, sur un arbre perché, tenait en son bec un fromage.",
    author: "Jean de La Fontaine",
    source: "Le Corbeau et le Renard, 1668",
    difficulty: "medium",
  },
  {
    id: "la-fontaine-2",
    content:
      "Rien ne sert de courir, il faut partir à point, dit le lièvre à la tortue.",
    author: "Jean de La Fontaine",
    source: "Le Lièvre et la Tortue, 1668",
    difficulty: "medium",
  },
  {
    id: "moliere-1",
    content:
      "Il n'y a plus d'enfants ; et voilà que j'en suis réduit à me défendre moi-même.",
    author: "Molière",
    source: "Le Malade imaginaire, 1673",
    difficulty: "medium",
  },
  {
    id: "pascal-1",
    content:
      "Le coeur a ses raisons que la raison ne connaît point ; on le sait en mille choses.",
    author: "Blaise Pascal",
    source: "Pensées, 1670",
    difficulty: "medium",
  },
  {
    id: "voltaire-1",
    content:
      "Il faut cultiver notre jardin, car le travail éloigne de nous trois grands maux : l'ennui, le vice et le besoin.",
    author: "Voltaire",
    source: "Candide, 1759",
    difficulty: "hard",
  },
  {
    id: "rousseau-1",
    content:
      "L'homme est né libre, et partout il est dans les fers. Tel se croit le maître des autres, qui ne laisse pas d'être plus esclave qu'eux.",
    author: "Jean-Jacques Rousseau",
    source: "Du contrat social, 1762",
    difficulty: "hard",
  },
  {
    id: "hugo-1",
    content:
      "Demain, dès l'aube, à l'heure où blanchit la campagne, je partirai. Vois-tu, je sais que tu m'attends.",
    author: "Victor Hugo",
    source: "Les Contemplations, 1856",
    difficulty: "hard",
  },
  {
    id: "hugo-2",
    content:
      "La musique exprime ce qui ne peut pas être dit et sur quoi il est impossible de rester silencieux.",
    author: "Victor Hugo",
    source: "Attribué à Victor Hugo",
    difficulty: "medium",
  },
  {
    id: "proverbe-5",
    content:
      "Chat échaudé craint l'eau froide, et un homme trompé se méfie de tout le monde.",
    author: "Anonyme",
    source: "Proverbe français",
    difficulty: "medium",
  },
  {
    id: "montaigne-1",
    content:
      "Je ne peins pas l'être, je peins le passage : non un passage d'âge en autre, mais de jour en jour, de minute en minute.",
    author: "Michel de Montaigne",
    source: "Essais, 1580",
    difficulty: "hard",
  },
  {
    id: "descartes-2",
    content:
      "Ce n'est pas assez d'avoir l'esprit bon, mais le principal est de l'appliquer bien.",
    author: "René Descartes",
    source: "Le Discours de la méthode, 1637",
    difficulty: "medium",
  },
  {
    id: "la-fontaine-3",
    content:
      "On a souvent besoin d'un plus petit que soi. De cette vérité deux fables feront foi.",
    author: "Jean de La Fontaine",
    source: "Le Lion et le Rat, 1668",
    difficulty: "medium",
  },
  {
    id: "proverbe-6",
    content: "Pierre qui roule n'amasse pas mousse.",
    author: "Anonyme",
    source: "Proverbe français",
    difficulty: "easy",
  },
];

export function getRandomQuote(excludeId?: string): Quote {
  const pool = excludeId
    ? QUOTES.filter((q) => q.id !== excludeId)
    : QUOTES;
  const source = pool.length > 0 ? pool : QUOTES;
  return source[Math.floor(Math.random() * source.length)];
}
