import { auth } from "@/auth";
import { parsePerformanceDetails } from "@/lib/performances";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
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

    const { showId } = body;
    if (!Number.isInteger(showId)) return badRequest("Invalid show");

    const { data, error } = parsePerformanceDetails(body);
    if (error !== undefined) return badRequest(error);

    const show = await prisma.show.findUnique({ where: { id: showId } });
    if (!show) {
      return NextResponse.json({ error: "Show not found" }, { status: 404 });
    }

    const performance = await prisma.performance.create({
      data: { ...data, userId, showId },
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
