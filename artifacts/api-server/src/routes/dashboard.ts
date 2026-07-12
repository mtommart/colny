import { Router, type IRouter } from "express";
import { and, count, eq, gte, isNull, lt, sql, sum } from "drizzle-orm";
import {
  db,
  flatsTable,
  residentsTable,
  visitorsTable,
  complaintsTable,
  billsTable,
  bookingsTable,
  noticesTable,
} from "@workspace/db";
import { GetDashboardSummaryResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const todayStr = startOfDay.toISOString().slice(0, 10);

  const [flatCounts] = await db
    .select({
      total: count(),
      occupied: sql<number>`count(*) filter (where ${flatsTable.status} = 'occupied')`,
      vacant: sql<number>`count(*) filter (where ${flatsTable.status} = 'vacant')`,
    })
    .from(flatsTable);

  const [{ totalResidents }] = await db.select({ totalResidents: count() }).from(residentsTable);

  const [{ visitorsToday }] = await db
    .select({ visitorsToday: count() })
    .from(visitorsTable)
    .where(gte(visitorsTable.createdAt, startOfDay));

  const [{ openComplaints }] = await db
    .select({ openComplaints: count() })
    .from(complaintsTable)
    .where(sql`${complaintsTable.status} != 'resolved'`);

  const [{ pendingBills }] = await db
    .select({ pendingBills: count() })
    .from(billsTable)
    .where(eq(billsTable.status, "pending"));

  const [{ overdueBills }] = await db
    .select({ overdueBills: count() })
    .from(billsTable)
    .where(eq(billsTable.status, "overdue"));

  const [{ collectedThisMonth }] = await db
    .select({ collectedThisMonth: sql<string>`coalesce(sum(${billsTable.amount}), 0)` })
    .from(billsTable)
    .where(and(eq(billsTable.status, "paid"), gte(billsTable.paidAt, startOfMonth)));

  const [{ dueThisMonth }] = await db
    .select({ dueThisMonth: sql<string>`coalesce(sum(${billsTable.amount}), 0)` })
    .from(billsTable)
    .where(sql`${billsTable.status} != 'paid'`);

  const [{ upcomingBookings }] = await db
    .select({ upcomingBookings: count() })
    .from(bookingsTable)
    .where(and(gte(bookingsTable.date, todayStr), eq(bookingsTable.status, "confirmed")));

  const pinnedNotices = await db.select().from(noticesTable).where(eq(noticesTable.pinned, true));

  const summary = {
    totalFlats: flatCounts.total,
    occupiedFlats: Number(flatCounts.occupied),
    vacantFlats: Number(flatCounts.vacant),
    totalResidents,
    visitorsToday,
    openComplaints,
    pendingBills,
    overdueBills,
    collectedThisMonth: Number(collectedThisMonth),
    dueThisMonth: Number(dueThisMonth),
    upcomingBookings,
    pinnedNotices,
  };

  res.json(GetDashboardSummaryResponse.parse(summary));
});

export default router;
