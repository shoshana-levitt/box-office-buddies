// Imports data/nyc-theatre-2026.json into the shows table.
//
//   npx ts-node prisma/import-shows.ts           dry run, changes nothing
//   npx ts-node prisma/import-shows.ts --apply   writes the changes
//
// Safe to rerun. A field is only updated while it still holds the value the
// importer last wrote, so anything edited by hand is kept and reported.
import { readFileSync } from "fs";
import { join } from "path";
import { Prisma, PrismaClient } from "@prisma/client";

const DATA_FILE = join(__dirname, "../data/nyc-theatre-2026.json");

interface Production {
  title: string;
  slug: string;
  category: string;
  type: string;
  venue: string;
  company: string | null;
  first_preview: string | null;
  opening: string | null;
  closing: string | null;
  performance_dates: string[];
  closing_is_scheduled: boolean;
  show_minutes: number | null;
  intermission_minutes: number | null;
  total_minutes: number | null;
  intermission_is_estimated: boolean;
}

type Value = string | number | boolean | string[] | null;
type Fields = Record<string, Value>;

const DATE_FIELDS = ["previewDate", "openingDate", "closingDate"];

export interface ImportReport {
  create: string[];
  update: string[];
  unchanged: number;
  keptEdits: string[];
  possibleMatches: string[];
  notInFile: string[];
}

export function readProductions(): Production[] {
  return JSON.parse(readFileSync(DATA_FILE, "utf8"));
}

function importKey(p: Production) {
  return [p.slug, p.venue, p.first_preview ?? p.opening ?? "unknown"].join("|");
}

function toFields(p: Production): Fields {
  return {
    showName: p.title,
    slug: p.slug,
    format: p.type,
    tier: p.category,
    company: p.company,
    locationName: p.venue,
    previewDate: p.first_preview,
    openingDate: p.opening,
    closingDate: p.closing,
    closingIsScheduled: p.closing_is_scheduled,
    performanceDates: p.performance_dates,
    showMinutes: p.show_minutes,
    intermissionMinutes: p.intermission_minutes,
    totalMinutes: p.total_minutes,
    intermissionIsEstimated: p.intermission_is_estimated,
  };
}

const day = (date: Date) => date.toISOString().slice(0, 10);
const same = (a: unknown, b: unknown) =>
  JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

// Database value in the same shape as the JSON file
function plain(value: unknown): Value {
  if (value instanceof Date) return day(value);
  if (Array.isArray(value)) return value.map((item) => day(item as Date));
  return (value ?? null) as Value;
}

function toDatabase(fields: Fields) {
  return Object.fromEntries(
    Object.entries(fields).map(([name, value]) => {
      if (Array.isArray(value)) return [name, value.map((d) => new Date(d))];
      if (DATE_FIELDS.includes(name) && value) {
        return [name, new Date(value as string)];
      }
      return [name, value];
    })
  );
}

export async function importShows(
  db: Prisma.TransactionClient,
  productions: Production[],
  apply: boolean,
  ignoreShowIds: number[] = []
): Promise<ImportReport> {
  const report: ImportReport = {
    create: [],
    update: [],
    unchanged: 0,
    keptEdits: [],
    possibleMatches: [],
    notInFile: [],
  };

  const keys = new Set(productions.map(importKey));
  if (keys.size !== productions.length) {
    throw new Error("The data file has two rows with the same slug, venue and date");
  }

  const shows = (await db.show.findMany()).filter(
    (show) => !ignoreShowIds.includes(show.id)
  );
  const byKey = new Map(shows.map((show) => [show.importKey, show]));
  // Shows the file no longer describes, or that were added by hand
  const unclaimed = shows.filter(
    (show) => !show.importKey || !keys.has(show.importKey)
  );

  for (const production of productions) {
    const key = importKey(production);
    const next = toFields(production);
    const show = byKey.get(key);

    if (!show) {
      // The date may have been corrected, or the show added by hand
      const match = unclaimed.find((other) =>
        other.importKey
          ? other.importKey.startsWith(`${production.slug}|${production.venue}|`)
          : normalize(other.showName) === normalize(production.title)
      );
      if (match) {
        report.possibleMatches.push(`${key} looks like show ${match.id}, skipped`);
        continue;
      }
      report.create.push(key);
      if (apply) {
        await db.show.create({
          data: {
            ...toDatabase(next),
            importKey: key,
            importedData: next,
          } as Prisma.ShowCreateInput,
        });
      }
      continue;
    }

    const last = (show.importedData ?? {}) as Fields;
    const current = show as unknown as Record<string, unknown>;
    const changes: Fields = {};
    const snapshot: Fields = { ...last };
    for (const [name, value] of Object.entries(next)) {
      const stored = plain(current[name]);
      if (same(stored, value)) {
        snapshot[name] = value;
      } else if (same(stored, last[name])) {
        changes[name] = value;
        snapshot[name] = value;
      } else {
        report.keptEdits.push(
          `${key}: ${name} stays ${JSON.stringify(stored)} (file has ${JSON.stringify(value)})`
        );
      }
    }

    const changed = Object.keys(changes);
    if (changed.length) report.update.push(`${key}: ${changed.join(", ")}`);
    else report.unchanged++;

    const snapshotChanged = Object.keys(next).some(
      (name) => !same(snapshot[name], last[name])
    );
    if (apply && (changed.length || snapshotChanged)) {
      await db.show.update({
        where: { id: show.id },
        data: { ...toDatabase(changes), importedData: snapshot },
      });
    }
  }

  report.notInFile = unclaimed
    .filter((show) => show.importKey)
    .map((show) => `${show.id} ${show.importKey}`);
  return report;
}

export function printReport(report: ImportReport, apply: boolean) {
  const section = (label: string, items: string[]) => {
    console.log(`${label}: ${items.length}`);
    items.forEach((item) => console.log(`  ${item}`));
  };
  console.log(apply ? "Applied" : "Dry run, nothing was written");
  section(apply ? "Created" : "Would create", report.create);
  section(apply ? "Updated" : "Would update", report.update);
  console.log(`Unchanged: ${report.unchanged}`);
  section("Manual edits kept", report.keptEdits);
  section("Possible matches to check by hand", report.possibleMatches);
  section("Imported earlier but no longer in the file (left alone)", report.notInFile);
}

export async function runImport(prisma: PrismaClient, apply: boolean) {
  const report = await prisma.$transaction(
    (tx) => importShows(tx, readProductions(), apply),
    { timeout: 60_000 }
  );
  printReport(report, apply);
}

if (require.main === module) {
  const prisma = new PrismaClient();
  runImport(prisma, process.argv.includes("--apply"))
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
