import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, complaintsTable, residentsTable, flatsTable } from "@workspace/db";
import {
  CreateComplaintBody,
  UpdateComplaintBody,
  UpdateComplaintParams,
  DeleteComplaintParams,
  ListComplaintsQueryParams,
  ListComplaintsResponse,
  CreateComplaintResponse,
  UpdateComplaintResponse,
} from "@workspace/api-zod";
import { flatLabel } from "../lib/labels";

const router: IRouter = Router();

const complaintSelection = {
  id: complaintsTable.id,
  title: complaintsTable.title,
  description: complaintsTable.description,
  category: complaintsTable.category,
  priority: complaintsTable.priority,
  status: complaintsTable.status,
  residentId: complaintsTable.residentId,
  createdAt: complaintsTable.createdAt,
  updatedAt: complaintsTable.updatedAt,
  residentName: residentsTable.name,
  tower: flatsTable.tower,
  unitNumber: flatsTable.unitNumber,
};

function shapeComplaint(row: Record<string, unknown>) {
  const { tower, unitNumber, ...rest } = row as any;
  return { ...rest, flatLabel: flatLabel({ tower, unitNumber }) };
}

router.get("/complaints", async (req, res): Promise<void> => {
  const query = ListComplaintsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const base = db
    .select(complaintSelection)
    .from(complaintsTable)
    .innerJoin(residentsTable, eq(complaintsTable.residentId, residentsTable.id))
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id));

  const rows = query.data.residentId
    ? await base.where(eq(complaintsTable.residentId, query.data.residentId)).orderBy(desc(complaintsTable.createdAt))
    : await base.orderBy(desc(complaintsTable.createdAt));

  res.json(ListComplaintsResponse.parse(rows.map(shapeComplaint)));
});

router.post("/complaints", async (req, res): Promise<void> => {
  const parsed = CreateComplaintBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [resident] = await db.select().from(residentsTable).where(eq(residentsTable.id, parsed.data.residentId));
  if (!resident) {
    res.status(400).json({ error: "residentId does not reference an existing resident" });
    return;
  }

  const [created] = await db.insert(complaintsTable).values(parsed.data).returning();

  const [row] = await db
    .select(complaintSelection)
    .from(complaintsTable)
    .innerJoin(residentsTable, eq(complaintsTable.residentId, residentsTable.id))
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id))
    .where(eq(complaintsTable.id, created.id));

  res.status(201).json(CreateComplaintResponse.parse(shapeComplaint(row)));
});

router.patch("/complaints/:id", async (req, res): Promise<void> => {
  const params = UpdateComplaintParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateComplaintBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(complaintsTable)
    .set(parsed.data)
    .where(eq(complaintsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Complaint not found" });
    return;
  }

  const [row] = await db
    .select(complaintSelection)
    .from(complaintsTable)
    .innerJoin(residentsTable, eq(complaintsTable.residentId, residentsTable.id))
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id))
    .where(eq(complaintsTable.id, updated.id));

  res.json(UpdateComplaintResponse.parse(shapeComplaint(row)));
});

router.delete("/complaints/:id", async (req, res): Promise<void> => {
  const params = DeleteComplaintParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db.delete(complaintsTable).where(eq(complaintsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Complaint not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
