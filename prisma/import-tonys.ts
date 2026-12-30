// Imports data/tony-awards-2026.json into the tony_nominations table.
//
//   npx ts-node prisma/import-tonys.ts           dry run, changes nothing
//   npx ts-node prisma/import-tonys.ts --apply   writes the changes
//
// Safe to rerun. Only adds missing nominations and links ones without a show.
// Anything else that differs from the file is kept and reported.
import { readFileSync } from "fs";
import { join } from "path";
import { Prisma, PrismaClient } from "@prisma/client";

const DATA_FILE = join(__dirname, "../data/tony-awards-2026.json");

interface TonyFile {
  year: number;
  nominations: {
    category: string;
    show: string;
    show_slug: string;
    nominee: string | null;
    role: string | null;
    won: boolean;
  }[];
}

async function importTonys(db: Prisma.TransactionClient, apply: boolean) {
  const { year, nominations }: TonyFile = JSON.parse(
    readFileSync(DATA_FILE, "utf8")
  );
  const stored = await db.tonyNomination.findMany({ where: { year } });
  const shows = await db.show.findMany({
    where: {
      tier: "broadway",
      slug: { in: nominations.map((nomination) => nomination.show_slug) },
    },
    select: { id: true, slug: true },
  });

  const missing: Prisma.TonyNominationCreateManyInput[] = [];
  const unlinked = new Set<string>();
  const different: string[] = [];
  let linked = 0;

  for (const { category, show, show_slug, nominee, role, won } of nominations) {
    const matches = shows.filter(({ slug }) => slug === show_slug);
    // Never guess between two productions with the same name
    const showId = matches.length === 1 ? matches[0].id : null;
    if (!showId) unlinked.add(show);

    const existing = stored.find(
      (row) =>
        row.category === category &&
        row.productionName === show &&
        row.nominee === nominee
    );
    if (!existing) {
      missing.push({
        year,
        category,
        productionName: show,
        nominee,
        role,
        won,
        showId,
      });
      continue;
    }
    if (existing.won !== won || existing.role !== role) {
      different.push(`${category}: ${nominee ?? show}`);
    }
    if (!existing.showId && showId) {
      linked++;
      if (apply) {
        await db.tonyNomination.update({
          where: { id: existing.id },
          data: { showId },
        });
      }
    }
  }
  if (apply) await db.tonyNomination.createMany({ data: missing });

  console.log(apply ? "Applied" : "Dry run, nothing was written");
  console.log(`Nominations in the file: ${nominations.length}`);
  console.log(`New: ${missing.length}, newly linked to a show: ${linked}`);
  console.log(`Not in shows: ${[...unlinked].join(", ") || "none"}`);
  console.log(`Different from the file, kept: ${different.join("; ") || "none"}`);
}

const prisma = new PrismaClient();
prisma
  .$transaction((tx) => importTonys(tx, process.argv.includes("--apply")))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
