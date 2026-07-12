import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, noticesTable } from "@workspace/db";
import {
  CreateNoticeBody,
  DeleteNoticeParams,
  ListNoticesResponse,
  CreateNoticeResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/notices", async (_req, res): Promise<void> => {
  const rows = await db.select().from(noticesTable).orderBy(desc(noticesTable.pinned), desc(noticesTable.createdAt));
  res.json(ListNoticesResponse.parse(rows));
});

router.post("/notices", async (req, res): Promise<void> => {
  const parsed = CreateNoticeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [created] = await db.insert(noticesTable).values(parsed.data).returning();
  res.status(201).json(CreateNoticeResponse.parse(created));
});

router.delete("/notices/:id", async (req, res): Promise<void> => {
  const params = DeleteNoticeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db.delete(noticesTable).where(eq(noticesTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Notice not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
