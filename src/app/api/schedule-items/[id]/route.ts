import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { scheduleItems, schedules } from "@/db/schema";
import {
  scheduleItemIdParamSchema,
  scheduleItemPayloadSchema,
} from "@/lib/validation/schedule-items";

function normalizeDescription(value?: string | null) {
  const next = value?.trim();
  return next ? next : null;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: idParam } = await params;
  const parsedId = scheduleItemIdParamSchema.safeParse(idParam);
  if (!parsedId.success) {
    return Response.json(
      { error: "Invalid schedule item id." },
      { status: 400 },
    );
  }
  const id = parsedId.data;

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

  const [existing] = await db
    .select({
      id: scheduleItems.id,
      currentDate: schedules.date,
    })
    .from(scheduleItems)
    .innerJoin(schedules, eq(scheduleItems.scheduleId, schedules.id))
    .where(eq(scheduleItems.id, id))
    .limit(1);

  if (!existing) {
    return Response.json(
      { error: "Schedule item not found." },
      { status: 404 },
    );
  }

  let nextScheduleId: number | null = null;

  if (existing.currentDate !== date) {
    let [targetSchedule] = await db
      .select({ id: schedules.id })
      .from(schedules)
      .where(eq(schedules.date, date))
      .limit(1);

    if (!targetSchedule) {
      const [created] = await db
        .insert(schedules)
        .values({ date })
        .returning({ id: schedules.id });
      targetSchedule = created;
    }

    nextScheduleId = targetSchedule.id;
  }

  const [updated] = await db
    .update(scheduleItems)
    .set({
      scheduleId: nextScheduleId ?? undefined,
      name,
      description: normalizeDescription(description),
      startTime,
      endTime,
    })
    .where(eq(scheduleItems.id, id))
    .returning();

  return Response.json(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: idParam } = await params;
  const parsedId = scheduleItemIdParamSchema.safeParse(idParam);
  if (!parsedId.success) {
    return Response.json(
      { error: "Invalid schedule item id." },
      { status: 400 },
    );
  }
  const id = parsedId.data;

  const deleted = await db
    .delete(scheduleItems)
    .where(eq(scheduleItems.id, id))
    .returning({ id: scheduleItems.id });

  if (deleted.length === 0) {
    return Response.json(
      { error: "Schedule item not found." },
      { status: 404 },
    );
  }

  return new Response(null, { status: 204 });
}
