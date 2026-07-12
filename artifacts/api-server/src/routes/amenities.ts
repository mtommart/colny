import { Router, type IRouter } from "express";
import { db, amenitiesTable } from "@workspace/db";
import { CreateAmenityBody, ListAmenitiesResponse, CreateAmenityResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/amenities", async (_req, res): Promise<void> => {
  const rows = await db.select().from(amenitiesTable).orderBy(amenitiesTable.name);
  res.json(ListAmenitiesResponse.parse(rows));
});

router.post("/amenities", async (req, res): Promise<void> => {
  const parsed = CreateAmenityBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [created] = await db.insert(amenitiesTable).values(parsed.data).returning();
  res.status(201).json(CreateAmenityResponse.parse(created));
});

export default router;
