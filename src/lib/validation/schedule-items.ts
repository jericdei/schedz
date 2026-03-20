import { z } from "zod";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const scheduleDateQuerySchema = z.object({
  date: z.string().regex(ISO_DATE_REGEX, "Date must be in YYYY-MM-DD format."),
});

export const scheduleItemPayloadSchema = z
  .object({
    date: z.string().trim().regex(ISO_DATE_REGEX, "Date must be YYYY-MM-DD."),
    name: z.string().trim().min(1, "Name is required."),
    description: z.string().trim().optional().nullable(),
    startTime: z
      .string()
      .trim()
      .regex(TIME_REGEX, "Start time must be HH:mm format."),
    endTime: z
      .string()
      .trim()
      .regex(TIME_REGEX, "End time must be HH:mm format."),
  })
  .refine((value) => value.startTime < value.endTime, {
    message: "End time must be after start time.",
    path: ["endTime"],
  });

export const scheduleItemIdParamSchema = z.coerce
  .number()
  .int()
  .positive("Schedule item id must be a positive integer.");
