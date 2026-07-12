import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import { db, visitorsTable, residentsTable, flatsTable } from "@workspace/db";
import {
  CreateVisitorBody,
  UpdateVisitorBody,
  UpdateVisitorParams,
  DeleteVisitorParams,
  ListVisitorsQueryParams,
  ListVisitorsResponse,
  CreateVisitorResponse,
  UpdateVisitorResponse,
} from "@workspace/api-zod";
import { flatLabel } from "../lib/labels";

const router: IRouter = Router();

const visitorSelection = {
  id: visitorsTable.id,
  name: visitorsTable.name,
  phone: visitorsTable.phone,
  purpose: visitorsTable.purpose,
  residentId: visitorsTable.residentId,
  status: visitorsTable.status,
  vehicleNumber: visitorsTable.vehicleNumber,
  expectedAt: visitorsTable.expectedAt,
  checkedInAt: visitorsTable.checkedInAt,
  checkedOutAt: visitorsTable.checkedOutAt,
  createdAt: visitorsTable.createdAt,
  residentName: residentsTable.name,
  tower: flatsTable.tower,
  unitNumber: flatsTable.unitNumber,
};

function shapeVisitor(row: Record<string, unknown>) {
  const { tower, unitNumber, ...rest } = row as any;
  return { ...rest, flatLabel: flatLabel({ tower, unitNumber }) };
}

router.get("/visitors", async (req, res): Promise<void> => {
  const query = ListVisitorsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const base = db
    .select(visitorSelection)
    .from(visitorsTable)
    .innerJoin(residentsTable, eq(visitorsTable.residentId, residentsTable.id))
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id));

  const rows = query.data.residentId
    ? await base.where(eq(visitorsTable.residentId, query.data.residentId)).orderBy(desc(visitorsTable.createdAt))
    : await base.orderBy(desc(visitorsTable.createdAt));

  res.json(ListVisitorsResponse.parse(rows.map(shapeVisitor)));
});

router.post("/visitors", async (req, res): Promise<void> => {
  const parsed = CreateVisitorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [resident] = await db.select().from(residentsTable).where(eq(residentsTable.id, parsed.data.residentId));
  if (!resident) {
    res.status(400).json({ error: "residentId does not reference an existing resident" });
    return;
  }

  const { expectedAt, ...rest } = parsed.data;
  const [created] = await db
    .insert(visitorsTable)
    .values({ ...rest, expectedAt: expectedAt ? new Date(expectedAt) : undefined })
    .returning();

  const [row] = await db
    .select(visitorSelection)
    .from(visitorsTable)
    .innerJoin(residentsTable, eq(visitorsTable.residentId, residentsTable.id))
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id))
    .where(eq(visitorsTable.id, created.id));

  res.status(201).json(CreateVisitorResponse.parse(shapeVisitor(row)));
});

router.patch("/visitors/:id", async (req, res): Promise<void> => {
  const params = UpdateVisitorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateVisitorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.status === "checked_in") {
    updates.checkedInAt = new Date();
  }
  if (parsed.data.status === "checked_out") {
    updates.checkedOutAt = new Date();
  }

  const [updated] = await db
    .update(visitorsTable)
    .set(updates)
    .where(eq(visitorsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Visitor not found" });
    return;
  }

  const [row] = await db
    .select(visitorSelection)
    .from(visitorsTable)
    .innerJoin(residentsTable, eq(visitorsTable.residentId, residentsTable.id))
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id))
    .where(eq(visitorsTable.id, updated.id));

  res.json(UpdateVisitorResponse.parse(shapeVisitor(row)));
});

router.delete("/visitors/:id", async (req, res): Promise<void> => {
  const params = DeleteVisitorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db.delete(visitorsTable).where(eq(visitorsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Visitor not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
