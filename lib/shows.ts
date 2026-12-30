import type { Show } from "@prisma/client";

export type ListedShow = Pick<
  Show,
  "id" | "showName" | "showImageUrl" | "format" | "tier" | "locationName"
>;

interface FilterOption {
  label: string;
  values: string[]; // matching values in the database
}

// Shows are listed in the order of these options: by category, then by type
export const CATEGORY_OPTIONS: FilterOption[] = [
  { label: "Broadway", values: ["broadway"] },
  { label: "Off-Broadway", values: ["off_broadway"] },
  { label: "Concert Performances", values: ["concert_event"] },
  { label: "Encores!", values: ["encores"] },
  { label: "City Center", values: ["city_center"] },
];

export const TYPE_OPTIONS: FilterOption[] = [
  { label: "Musical", values: ["musical"] },
  { label: "Play", values: ["play"] },
  { label: "Concert/Other", values: ["concert", "special"] },
];

export function getLabel(options: FilterOption[], value: string) {
  return options.find((option) => option.values.includes(value))?.label;
}

function rank(options: FilterOption[], value: string) {
  const index = options.findIndex((option) => option.values.includes(value));
  return index === -1 ? options.length : index;
}

export function compareShows(a: ListedShow, b: ListedShow) {
  return (
    rank(CATEGORY_OPTIONS, a.tier) - rank(CATEGORY_OPTIONS, b.tier) ||
    rank(TYPE_OPTIONS, a.format) - rank(TYPE_OPTIONS, b.format) ||
    a.showName.localeCompare(b.showName, "en", { numeric: true }) ||
    a.id - b.id
  );
}

// Selecting nothing in a filter is the same as selecting everything
export function matchesFilter(
  options: FilterOption[],
  selected: string[],
  value: string
) {
  return (
    selected.length === 0 ||
    options.some(
      (option) =>
        selected.includes(option.label) && option.values.includes(value)
    )
  );
}

// Lowercase words without accents or punctuation
function toWords(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function allowedTypos(word: string) {
  if (word.length < 3) return 0;
  return word.length < 5 ? 1 : 2;
}

// Fewest typos (a wrong, missing, extra or swapped letter) that turn the typed
// text into the target, or into the start of it while it is still being typed
function countTypos(typed: string, target: string) {
  let beforePrevious: number[] = [];
  let previous = Array.from({ length: target.length + 1 }, (_, j) => j);
  for (let i = 1; i <= typed.length; i++) {
    const current = [i];
    for (let j = 1; j <= target.length; j++) {
      const isSame = typed[i - 1] === target[j - 1];
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (isSame ? 0 : 1)
      );
      const isSwapped =
        i > 1 &&
        j > 1 &&
        typed[i - 1] === target[j - 2] &&
        typed[i - 2] === target[j - 1];
      if (isSwapped) {
        current[j] = Math.min(current[j], beforePrevious[j - 2] + 1);
      }
    }
    beforePrevious = previous;
    previous = current;
  }
  return Math.min(...previous);
}

// How well a title contains the typed words, lower is better, null if it doesn't
function scoreExact(typed: string[], title: string[]): number | null {
  const typedText = typed.join("");
  const titleText = title.join("");
  if (titleText === typedText) return 0;
  if (titleText.startsWith(typedText)) return 1;
  if (typed.every((word) => title.some((other) => other.startsWith(word)))) {
    return 2;
  }
  // Short text turns up inside unrelated words, like "rent" in "grandparents"
  return typedText.length > 4 && titleText.includes(typedText) ? 3 : null;
}

// Total typos across the typed words, null if a word is not close to any other
function scoreSimilar(typed: string[], title: string[]): number | null {
  let total = 0;
  for (const word of typed) {
    const typos = Math.min(...title.map((other) => countTypos(word, other)));
    if (typos > allowedTypos(word)) return null;
    total += typos;
  }
  return total;
}

// Titles containing what was typed, best matches first and otherwise in the
// given order. If there are none, the titles closest to it in spelling.
export function searchShows<T extends { showName: string }>(
  shows: T[],
  query: string
): T[] {
  const typed = toWords(query);
  if (typed.length === 0) return shows;

  const titles = shows.map((show) => ({ show, words: toWords(show.showName) }));
  const findMatches = (score: typeof scoreExact) =>
    titles.flatMap(({ show, words }) => {
      const value = score(typed, words);
      return value === null ? [] : [{ show, score: value }];
    });

  const exact = findMatches(scoreExact);
  if (exact.length > 0) {
    return exact.sort((a, b) => a.score - b.score).map(({ show }) => show);
  }
  const similar = findMatches(scoreSimilar);
  const closest = Math.min(...similar.map(({ score }) => score));
  return similar
    .filter(({ score }) => score === closest)
    .map(({ show }) => show);
}
