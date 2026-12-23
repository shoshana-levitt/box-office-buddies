import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const TIMES = ["matinee", "evening"];
const STATUSES = ["preview"];
const PURCHASE_METHODS = ["lottery", "rush"];
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

// Accepts only real calendar dates in YYYY-MM-DD format
function parseDate(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return null;
  }
  return date;
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json(
        { error: "Please sign in to log a performance" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return badRequest("Invalid request body");
    }

    const { showId, time } = body;
    const status = body.status || null;
    const purchaseMethod = body.purchaseMethod || null;
    const date = parseDate(body.date);

    if (!Number.isInteger(showId)) return badRequest("Invalid show");
    if (!date) return badRequest("Invalid date");
    // One day of leeway, since the user's timezone may be ahead of the server's
    if (date.getTime() > Date.now() + ONE_DAY_MS) {
      return badRequest("Date cannot be in the future");
    }
    if (!TIMES.includes(time)) return badRequest("Invalid time");
    if (status && !STATUSES.includes(status)) {
      return badRequest("Invalid status");
    }
    if (purchaseMethod && !PURCHASE_METHODS.includes(purchaseMethod)) {
      return badRequest("Invalid purchase method");
    }

    const show = await prisma.show.findUnique({ where: { id: showId } });
    if (!show) {
      return NextResponse.json({ error: "Show not found" }, { status: 404 });
    }

    const performance = await prisma.performance.create({
      data: { userId, showId, date, time, status, purchaseMethod },
    });

    return NextResponse.json(performance, { status: 201 });
  } catch (error) {
    console.error("Error logging performance:", error);
    return NextResponse.json(
      { error: "Error logging performance" },
      { status: 500 }
    );
  }
}
