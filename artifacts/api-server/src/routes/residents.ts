import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, residentsTable, flatsTable } from "@workspace/db";
import {
  CreateResidentBody,
  UpdateResidentBody,
  GetResidentParams,
  GetResidentResponse,
  UpdateResidentParams,
  UpdateResidentResponse,
  DeleteResidentParams,
  ListResidentsResponse,
  CreateResidentResponse,
  GetMyResidentResponse,
} from "@workspace/api-zod";
import { flatLabel } from "../lib/labels";

const router: IRouter = Router();

async function residentWithFlat(residentId: number) {
  const [row] = await db
    .select({
      id: residentsTable.id,
      name: residentsTable.name,
      email: residentsTable.email,
      phone: residentsTable.phone,
      role: residentsTable.role,
      flatId: residentsTable.flatId,
      avatarUrl: residentsTable.avatarUrl,
      createdAt: residentsTable.createdAt,
      tower: flatsTable.tower,
      unitNumber: flatsTable.unitNumber,
    })
    .from(residentsTable)
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id))
    .where(eq(residentsTable.id, residentId));

  if (!row) return null;

  const { tower, unitNumber, ...rest } = row;
  return { ...rest, flatLabel: flatLabel({ tower, unitNumber }) };
}

router.get("/residents", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: residentsTable.id,
      name: residentsTable.name,
      email: residentsTable.email,
      phone: residentsTable.phone,
      role: residentsTable.role,
      flatId: residentsTable.flatId,
      avatarUrl: residentsTable.avatarUrl,
      createdAt: residentsTable.createdAt,
      tower: flatsTable.tower,
      unitNumber: flatsTable.unitNumber,
    })
    .from(residentsTable)
    .innerJoin(flatsTable, eq(residentsTable.flatId, flatsTable.id))
    .orderBy(residentsTable.name);

  const residents = rows.map(({ tower, unitNumber, ...rest }) => ({
    ...rest,
    flatLabel: flatLabel({ tower, unitNumber }),
  }));

  res.json(ListResidentsResponse.parse(residents));
});

router.post("/residents", async (req, res): Promise<void> => {
  const parsed = CreateResidentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [flat] = await db.select().from(flatsTable).where(eq(flatsTable.id, parsed.data.flatId));
  if (!flat) {
    res.status(400).json({ error: "flatId does not reference an existing flat" });
    return;
  }

  const [created] = await db.insert(residentsTable).values(parsed.data).returning();
  const resident = await residentWithFlat(created.id);
  res.status(201).json(CreateResidentResponse.parse(resident));
});

router.get("/residents/me", async (_req, res): Promise<void> => {
  const [first] = await db.select().from(residentsTable).orderBy(residentsTable.id).limit(1);
  if (!first) {
    res.status(404).json({ error: "No demo resident configured" });
    return;
  }

  const resident = await residentWithFlat(first.id);
  res.json(GetMyResidentResponse.parse(resident));
});

router.get("/residents/:id", async (req, res): Promise<void> => {
  const params = GetResidentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const resident = await residentWithFlat(params.data.id);
  if (!resident) {
    res.status(404).json({ error: "Resident not found" });
    return;
  }

  res.json(GetResidentResponse.parse(resident));
});

router.patch("/residents/:id", async (req, res): Promise<void> => {
  const params = UpdateResidentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateResidentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(residentsTable)
    .set(parsed.data)
    .where(eq(residentsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Resident not found" });
    return;
  }

  const resident = await residentWithFlat(updated.id);
  res.json(UpdateResidentResponse.parse(resident));
});

router.delete("/residents/:id", async (req, res): Promise<void> => {
  const params = DeleteResidentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db.delete(residentsTable).where(eq(residentsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Resident not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
