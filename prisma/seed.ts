import { PrismaClient } from "@prisma/client";
import { runImport } from "./import-shows";

const prisma = new PrismaClient();

// Loads the real shows. Existing data is never deleted, so this is safe to rerun.
runImport(prisma, true)
  .then(() => console.log("Database has been seeded"))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
