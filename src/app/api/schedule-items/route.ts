import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db/client";
import { scheduleItems, schedules } from "@/db/schema";
import {
  scheduleDateQuerySchema,
  scheduleItemPayloadSchema,
} from "@/lib/validation/schedule-items";

function normalizeDescription(value?: string | null) {
  const next = value?.trim();
  return next ? next : null;
}

export async function GET(request: NextRequest) {
  const parsedQuery = scheduleDateQuerySchema.safeParse({
    date: request.nextUrl.searchParams.get("date"),
  });

  if (!parsedQuery.success) {
    return Response.json(
      { error: "A valid date query param (YYYY-MM-DD) is required." },
      { status: 400 },
    );
  }
  const { date } = parsedQuery.data;

  const [schedule] = await db
    .select({ id: schedules.id })
    .from(schedules)
    .where(eq(schedules.date, date))
    .limit(1);

  if (!schedule) {
    return Response.json([]);
  }

  const items = await db
    .select({
      id: scheduleItems.id,
      scheduleId: scheduleItems.scheduleId,
      name: scheduleItems.name,
      description: scheduleItems.description,
      startTime: scheduleItems.startTime,
      endTime: scheduleItems.endTime,
      createdAt: scheduleItems.createdAt,
    })
    .from(scheduleItems)
    .where(eq(scheduleItems.scheduleId, schedule.id));

  return Response.json(items);
}

export async function POST(request: Request) {
  const parsedBody = scheduleItemPayloadSchema.safeParse(await request.json());
  if (!parsedBody.success) {
    return Response.json(
      {
        error:
          "Invalid payload. Provide date, name, startTime, and endTime in valid formats.",
        details: parsedBody.error.flatten(),
      },
      { status: 400 },
    );
  }
  const { date, name, description, startTime, endTime } = parsedBody.data;

  let [schedule] = await db
    .select({ id: schedules.id })
    .from(schedules)
    .where(eq(schedules.date, date))
    .limit(1);

  if (!schedule) {
    const [createdSchedule] = await db
      .insert(schedules)
      .values({ date })
      .returning({ id: schedules.id });
    schedule = createdSchedule;
  }

  const [created] = await db
    .insert(scheduleItems)
    .values({
      scheduleId: schedule.id,
      name,
      description: normalizeDescription(description),
      startTime,
      endTime,
    })
    .returning();

  return Response.json(created, { status: 201 });
}
