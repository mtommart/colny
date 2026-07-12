import { date, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { amenitiesTable } from "./amenities";
import { residentsTable } from "./residents";

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  amenityId: integer("amenity_id")
    .notNull()
    .references(() => amenitiesTable.id, { onDelete: "cascade" }),
  residentId: integer("resident_id")
    .notNull()
    .references(() => residentsTable.id, { onDelete: "cascade" }),
  date: date("date", { mode: "string" }).notNull(),
  timeSlot: text("time_slot").notNull(),
  status: text("status").notNull().default("confirmed"), // confirmed | cancelled
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ id: true, createdAt: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
