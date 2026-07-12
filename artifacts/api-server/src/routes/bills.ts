import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, billsTable, residentsTable, flatsTable } from "@workspace/db";
import {
  CreateBillBody,
  UpdateBillBody,
  UpdateBillParams,
  DeleteBillParams,
  ListBillsQueryParams,
  ListBillsResponse,
  CreateBillResponse,
  UpdateBillResponse,
} from "@workspace/api-zod";
import { flatLabel } from "../lib/labels";

const router: IRouter = Router();

const billSelection = {
  id: billsTable.id,
  residentId: billsTable.residentId,
  period: billsTable.period,
  amount: billsTable.amount,
  lateFee: billsTable.lateFee,
  status: billsTable.status,
  dueDate: billsTable.dueDate,
  paidAt: billsTable.paidAt,
  createdAt: billsTable.createdAt,
  residentName: residentsTable.name,
  tower: flatsTable.tower,
  unitNumber: flatsTable.unitNumber,
};

function shapeBill(row: Record<string, unknown>) {
  const { tower, unitNumber, amount, lateFee, ...rest } = row as any;
  return { ...rest, amount: Number(amount), lateFee: Number(lateFee), flatLabel: flatLabel({ tower, unitNumber }) };
}

router.get("/bills", async (req, res): Promise<void> => {
  const query = ListBillsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const base = db
    .select(billSelection)
    .from(billsTable)
    .innerJoin(residentsTable, eq(billsTable.residentId, residentsTable.id))
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id));

  const rows = query.data.residentId
    ? await base.where(eq(billsTable.residentId, query.data.residentId)).orderBy(desc(billsTable.dueDate))
    : await base.orderBy(desc(billsTable.dueDate));

  res.json(ListBillsResponse.parse(rows.map(shapeBill)));
});

router.post("/bills", async (req, res): Promise<void> => {
  const parsed = CreateBillBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [resident] = await db.select().from(residentsTable).where(eq(residentsTable.id, parsed.data.residentId));
  if (!resident) {
    res.status(400).json({ error: "residentId does not reference an existing resident" });
    return;
  }

  const { amount, lateFee, dueDate, ...rest } = parsed.data;
  const [created] = await db
    .insert(billsTable)
    .values({
      ...rest,
      dueDate: dueDate.toISOString().slice(0, 10),
      amount: amount.toString(),
      lateFee: lateFee !== undefined ? lateFee.toString() : undefined,
    })
    .returning();

  const [row] = await db
    .select(billSelection)
    .from(billsTable)
    .innerJoin(residentsTable, eq(billsTable.residentId, residentsTable.id))
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id))
    .where(eq(billsTable.id, created.id));

  res.status(201).json(CreateBillResponse.parse(shapeBill(row)));
});

router.patch("/bills/:id", async (req, res): Promise<void> => {
  const params = UpdateBillParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateBillBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { lateFee, status, ...rest } = parsed.data;
  const updates: Record<string, unknown> = { ...rest };
  if (lateFee !== undefined) updates.lateFee = lateFee.toString();
  if (status !== undefined) {
    updates.status = status;
    if (status === "paid") updates.paidAt = new Date();
  }

  const [updated] = await db.update(billsTable).set(updates).where(eq(billsTable.id, params.data.id)).returning();

  if (!updated) {
    res.status(404).json({ error: "Bill not found" });
    return;
  }

  const [row] = await db
    .select(billSelection)
    .from(billsTable)
    .innerJoin(residentsTable, eq(billsTable.residentId, residentsTable.id))
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id))
    .where(eq(billsTable.id, updated.id));

  res.json(UpdateBillResponse.parse(shapeBill(row)));
});

router.delete("/bills/:id", async (req, res): Promise<void> => {
  const params = DeleteBillParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db.delete(billsTable).where(eq(billsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Bill not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
