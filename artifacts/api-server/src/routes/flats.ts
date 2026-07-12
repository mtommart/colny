import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, flatsTable } from "@workspace/db";
import {
  CreateFlatBody,
  UpdateFlatBody,
  GetFlatParams,
  GetFlatResponse,
  UpdateFlatParams,
  UpdateFlatResponse,
  DeleteFlatParams,
  ListFlatsResponse,
  CreateFlatResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/flats", async (_req, res): Promise<void> => {
  const flats = await db.select().from(flatsTable).orderBy(flatsTable.tower, flatsTable.unitNumber);
  res.json(ListFlatsResponse.parse(flats));
});

router.post("/flats", async (req, res): Promise<void> => {
  const parsed = CreateFlatBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [flat] = await db.insert(flatsTable).values(parsed.data).returning();
  res.status(201).json(CreateFlatResponse.parse(flat));
});

router.get("/flats/:id", async (req, res): Promise<void> => {
  const params = GetFlatParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [flat] = await db.select().from(flatsTable).where(eq(flatsTable.id, params.data.id));
  if (!flat) {
    res.status(404).json({ error: "Flat not found" });
    return;
  }

  res.json(GetFlatResponse.parse(flat));
});

router.patch("/flats/:id", async (req, res): Promise<void> => {
  const params = UpdateFlatParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateFlatBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [flat] = await db
    .update(flatsTable)
    .set(parsed.data)
    .where(eq(flatsTable.id, params.data.id))
    .returning();

  if (!flat) {
    res.status(404).json({ error: "Flat not found" });
    return;
  }

  res.json(UpdateFlatResponse.parse(flat));
});

router.delete("/flats/:id", async (req, res): Promise<void> => {
  const params = DeleteFlatParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [flat] = await db.delete(flatsTable).where(eq(flatsTable.id, params.data.id)).returning();
  if (!flat) {
    res.status(404).json({ error: "Flat not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
