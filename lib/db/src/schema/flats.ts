import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const flatsTable = pgTable("flats", {
  id: serial("id").primaryKey(),
  unitNumber: text("unit_number").notNull(),
  tower: text("tower").notNull(),
  floor: integer("floor").notNull(),
  type: text("type").notNull(), // 1bhk | 2bhk | 3bhk | 4bhk | penthouse
  status: text("status").notNull().default("vacant"), // occupied | vacant
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFlatSchema = createInsertSchema(flatsTable).omit({ id: true, createdAt: true });
export type InsertFlat = z.infer<typeof insertFlatSchema>;
export type Flat = typeof flatsTable.$inferSelect;
