import { relations } from "drizzle-orm";
import { sqliteTable } from "drizzle-orm/sqlite-core";

export const schedules = sqliteTable("schedules", ({ text, integer }) => ({
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(), // YYYY-MM-DD format
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
}));

export const scheduleRelations = relations(schedules, ({ many }) => ({
  items: many(scheduleItems),
}));

export const scheduleItems = sqliteTable(
  "schedule_items",
  ({ text, integer }) => ({
    id: integer("id").primaryKey({ autoIncrement: true }),
    scheduleId: integer("schedule_id").references(() => schedules.id),
    name: text("name").notNull(),
    description: text("description"),
    startTime: text("start_time").notNull(), // HH:mm format
    endTime: text("end_time").notNull(), // HH:mm format
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  }),
);

export const scheduleItemRelations = relations(scheduleItems, ({ one }) => ({
  schedule: one(schedules, {
    fields: [scheduleItems.scheduleId],
    references: [schedules.id],
  }),
}));

export type InsertScheduleItem = typeof scheduleItems.$inferInsert;
export type SelectScheduleItem = typeof scheduleItems.$inferSelect;
export type InsertSchedule = typeof schedules.$inferInsert;
export type SelectSchedule = typeof schedules.$inferSelect;
