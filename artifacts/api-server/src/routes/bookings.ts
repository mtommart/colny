import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, bookingsTable, residentsTable, flatsTable, amenitiesTable } from "@workspace/db";
import {
  CreateBookingBody,
  UpdateBookingBody,
  UpdateBookingParams,
  DeleteBookingParams,
  ListBookingsQueryParams,
  ListBookingsResponse,
  CreateBookingResponse,
  UpdateBookingResponse,
} from "@workspace/api-zod";
import { flatLabel } from "../lib/labels";

const router: IRouter = Router();

const bookingSelection = {
  id: bookingsTable.id,
  amenityId: bookingsTable.amenityId,
  residentId: bookingsTable.residentId,
  date: bookingsTable.date,
  timeSlot: bookingsTable.timeSlot,
  status: bookingsTable.status,
  createdAt: bookingsTable.createdAt,
  amenityName: amenitiesTable.name,
  residentName: residentsTable.name,
  tower: flatsTable.tower,
  unitNumber: flatsTable.unitNumber,
};

function shapeBooking(row: Record<string, unknown>) {
  const { tower, unitNumber, ...rest } = row as any;
  return { ...rest, flatLabel: flatLabel({ tower, unitNumber }) };
}

function bookingQuery() {
  return db
    .select(bookingSelection)
    .from(bookingsTable)
    .innerJoin(amenitiesTable, eq(bookingsTable.amenityId, amenitiesTable.id))
    .innerJoin(residentsTable, eq(bookingsTable.residentId, residentsTable.id))
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id));
}

router.get("/bookings", async (req, res): Promise<void> => {
  const query = ListBookingsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const rows = query.data.residentId
    ? await bookingQuery().where(eq(bookingsTable.residentId, query.data.residentId)).orderBy(desc(bookingsTable.date))
    : await bookingQuery().orderBy(desc(bookingsTable.date));

  res.json(ListBookingsResponse.parse(rows.map(shapeBooking)));
});

router.post("/bookings", async (req, res): Promise<void> => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [amenity] = await db.select().from(amenitiesTable).where(eq(amenitiesTable.id, parsed.data.amenityId));
  if (!amenity) {
    res.status(400).json({ error: "amenityId does not reference an existing amenity" });
    return;
  }

  const [resident] = await db.select().from(residentsTable).where(eq(residentsTable.id, parsed.data.residentId));
  if (!resident) {
    res.status(400).json({ error: "residentId does not reference an existing resident" });
    return;
  }

  const [created] = await db
    .insert(bookingsTable)
    .values({ ...parsed.data, date: parsed.data.date.toISOString().slice(0, 10) })
    .returning();
  const [row] = await bookingQuery().where(eq(bookingsTable.id, created.id));

  res.status(201).json(CreateBookingResponse.parse(shapeBooking(row)));
});

router.patch("/bookings/:id", async (req, res): Promise<void> => {
  const params = UpdateBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(bookingsTable)
    .set(parsed.data)
    .where(eq(bookingsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  const [row] = await bookingQuery().where(eq(bookingsTable.id, updated.id));
  res.json(UpdateBookingResponse.parse(shapeBooking(row)));
});

router.delete("/bookings/:id", async (req, res): Promise<void> => {
  const params = DeleteBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db.delete(bookingsTable).where(eq(bookingsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
