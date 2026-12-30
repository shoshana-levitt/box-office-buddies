## Getting Started

Apply the migrations and load the shows:

```bash
npx prisma migrate deploy
npx prisma db seed
```

The shows come from `data/nyc-theatre-2026.json`. To preview an import after editing that file, then apply it:

```bash
npx ts-node prisma/import-shows.ts
npx ts-node prisma/import-shows.ts --apply
```

Both are safe to rerun. Fields you have edited by hand in the database are kept. A show you delete from the database is created again unless you also remove it from the file.

Runtimes are in minutes: `showMinutes` (without intermission) plus `intermissionMinutes` equals `totalMinutes`. When no intermission length was published it is counted as 15 minutes and `intermissionIsEstimated` is true. Runtimes that were never published are empty.

The 2026 Tony Awards nominations and winners come from `data/tony-awards-2026.json`. Import the shows first, then preview and apply:

```bash
npx ts-node prisma/import-tonys.ts
npx ts-node prisma/import-tonys.ts --apply
```

It is safe to rerun: it only adds missing nominations and links ones without a show.

Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```
