import { auth } from "@/auth";
import { parsePerformanceDetails } from "@/lib/performances";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return errorResponse("Please sign in to edit a performance", 401);
    }

    const id = Number((await params).id);
    if (!Number.isInteger(id)) return errorResponse("Invalid performance", 400);

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return errorResponse("Invalid request body", 400);
    }

    const { data, error } = parsePerformanceDetails(body);
    if (error !== undefined) return errorResponse(error, 400);

    // Matching on userId ensures users can only edit their own performances
    const { count } = await prisma.performance.updateMany({
      where: { id, userId },
      data,
    });
    if (count === 0) return errorResponse("Performance not found", 404);

    return NextResponse.json({ id });
  } catch (error) {
    console.error("Error updating performance:", error);
    return errorResponse("Error updating performance", 500);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return errorResponse("Please sign in to remove a performance", 401);
    }

    const id = Number((await params).id);
    if (!Number.isInteger(id)) return errorResponse("Invalid performance", 400);

    // Matching on userId ensures users can only remove their own performances
    const { count } = await prisma.performance.deleteMany({
      where: { id, userId },
    });
    if (count === 0) return errorResponse("Performance not found", 404);

    return NextResponse.json({ id });
  } catch (error) {
    console.error("Error removing performance:", error);
    return errorResponse("Error removing performance", 500);
  }
}
