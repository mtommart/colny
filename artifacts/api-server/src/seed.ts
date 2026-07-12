import {
  db,
  flatsTable,
  residentsTable,
  visitorsTable,
  complaintsTable,
  billsTable,
  noticesTable,
  amenitiesTable,
  bookingsTable,
} from "@workspace/db";

async function main() {
  const existing = await db.select().from(flatsTable).limit(1);
  if (existing.length > 0) {
    console.log("Seed skipped: data already present.");
    return;
  }

  const [flatA101, flatA102, flatB201, flatB202, flatC301, flatC302] = await db
    .insert(flatsTable)
    .values([
      { unitNumber: "101", tower: "Tower A", floor: 1, type: "2bhk", status: "occupied" },
      { unitNumber: "102", tower: "Tower A", floor: 1, type: "1bhk", status: "vacant" },
      { unitNumber: "201", tower: "Tower B", floor: 2, type: "3bhk", status: "occupied" },
      { unitNumber: "202", tower: "Tower B", floor: 2, type: "2bhk", status: "occupied" },
      { unitNumber: "301", tower: "Tower C", floor: 3, type: "4bhk", status: "occupied" },
      { unitNumber: "302", tower: "Tower C", floor: 3, type: "penthouse", status: "vacant" },
    ])
    .returning();

  const [residentAsha, residentRohan, residentMeera, residentVikram] = await db
    .insert(residentsTable)
    .values([
      {
        name: "Asha Nair",
        email: "asha.nair@example.com",
        phone: "+91 98450 11234",
        role: "owner",
        flatId: flatA101.id,
        avatarUrl: null,
      },
      {
        name: "Rohan Mehta",
        email: "rohan.mehta@example.com",
        phone: "+91 98220 55871",
        role: "tenant",
        flatId: flatB201.id,
        avatarUrl: null,
      },
      {
        name: "Meera Iyer",
        email: "meera.iyer@example.com",
        phone: "+91 99870 44210",
        role: "owner",
        flatId: flatB202.id,
        avatarUrl: null,
      },
      {
        name: "Vikram Rao",
        email: "vikram.rao@example.com",
        phone: "+91 90080 12309",
        role: "owner",
        flatId: flatC301.id,
        avatarUrl: null,
      },
    ])
    .returning();

  await db.insert(visitorsTable).values([
    {
      name: "Suresh (Zomato)",
      phone: "+91 90001 22334",
      purpose: "delivery",
      residentId: residentAsha.id,
      status: "checked_in",
      vehicleNumber: "KA-05-AB-1234",
      checkedInAt: new Date(Date.now() - 1000 * 60 * 20),
    },
    {
      name: "Priya Sharma",
      phone: "+91 98111 44556",
      purpose: "guest",
      residentId: residentAsha.id,
      status: "approved",
      expectedAt: new Date(Date.now() + 1000 * 60 * 60 * 3),
    },
    {
      name: "Ola Cab - Ganesh",
      phone: "+91 97400 33221",
      purpose: "cab",
      residentId: residentRohan.id,
      status: "pending",
      vehicleNumber: "KA-01-CD-9988",
      expectedAt: new Date(Date.now() + 1000 * 60 * 30),
    },
    {
      name: "Lakshmi (Housekeeping)",
      phone: "+91 96200 88112",
      purpose: "maid",
      residentId: residentMeera.id,
      status: "checked_out",
      checkedInAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
      checkedOutAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    },
    {
      name: "Amazon - Deepak",
      phone: "+91 89400 55667",
      purpose: "delivery",
      residentId: residentVikram.id,
      status: "denied",
    },
  ]);

  await db.insert(complaintsTable).values([
    {
      title: "Leaking pipe under kitchen sink",
      description: "Water has been pooling under the sink cabinet for two days.",
      category: "plumbing",
      priority: "high",
      status: "in_progress",
      residentId: residentAsha.id,
    },
    {
      title: "Flickering hallway light",
      description: "The light near the lift lobby on the 2nd floor keeps flickering at night.",
      category: "electrical",
      priority: "low",
      status: "open",
      residentId: residentRohan.id,
    },
    {
      title: "Unauthorized parking in allotted spot",
      description: "A visitor's car has been parked in my numbered spot since yesterday.",
      category: "parking",
      priority: "medium",
      status: "open",
      residentId: residentMeera.id,
    },
    {
      title: "Garbage not collected",
      description: "Housekeeping missed our floor's garbage pickup this morning.",
      category: "housekeeping",
      priority: "medium",
      status: "resolved",
      residentId: residentVikram.id,
    },
  ]);

  const today = new Date();
  const dueSoon = new Date(today.getFullYear(), today.getMonth(), 10).toISOString().slice(0, 10);
  const overdueDate = new Date(today.getFullYear(), today.getMonth() - 1, 10).toISOString().slice(0, 10);

  await db.insert(billsTable).values([
    {
      residentId: residentAsha.id,
      period: "July 2026",
      amount: "4500.00",
      lateFee: "0",
      status: "pending",
      dueDate: dueSoon,
    },
    {
      residentId: residentRohan.id,
      period: "June 2026",
      amount: "5200.00",
      lateFee: "250.00",
      status: "overdue",
      dueDate: overdueDate,
    },
    {
      residentId: residentMeera.id,
      period: "July 2026",
      amount: "4800.00",
      lateFee: "0",
      status: "paid",
      dueDate: dueSoon,
      paidAt: new Date(),
    },
    {
      residentId: residentVikram.id,
      period: "July 2026",
      amount: "6100.00",
      lateFee: "0",
      status: "pending",
      dueDate: dueSoon,
    },
  ]);

  await db.insert(noticesTable).values([
    {
      title: "Annual water tank cleaning on July 18th",
      body: "Water supply will be interrupted from 9 AM to 1 PM across all towers for the scheduled annual cleaning.",
      category: "maintenance",
      pinned: true,
    },
    {
      title: "Independence Day community celebration",
      body: "Join us at the clubhouse lawn on August 15th, 8 AM, for flag hoisting followed by breakfast.",
      category: "event",
      pinned: true,
    },
    {
      title: "New visitor gate pass process from August",
      body: "All visitors must be pre-approved through the resident app starting next month.",
      category: "general",
      pinned: false,
    },
    {
      title: "Fire safety drill on July 25th",
      body: "A mandatory fire evacuation drill will be conducted at 11 AM. Please cooperate with the security team.",
      category: "emergency",
      pinned: false,
    },
  ]);

  const [clubhouse, pool, tennisCourt] = await db
    .insert(amenitiesTable)
    .values([
      {
        name: "Clubhouse Hall",
        description: "A spacious hall for community gatherings and private events, with seating for up to 80 guests.",
        capacity: 80,
        imageUrl: null,
      },
      {
        name: "Swimming Pool",
        description: "Temperature-controlled pool open year-round, with a dedicated kids' section.",
        capacity: 25,
        imageUrl: null,
      },
      {
        name: "Tennis Court",
        description: "Full-size synthetic tennis court with evening floodlights.",
        capacity: 4,
        imageUrl: null,
      },
    ])
    .returning();

  const tomorrow = new Date(today.getTime() + 1000 * 60 * 60 * 24).toISOString().slice(0, 10);
  const nextWeek = new Date(today.getTime() + 1000 * 60 * 60 * 24 * 7).toISOString().slice(0, 10);

  await db.insert(bookingsTable).values([
    {
      amenityId: clubhouse.id,
      residentId: residentAsha.id,
      date: nextWeek,
      timeSlot: "18:00 - 21:00",
      status: "confirmed",
    },
    {
      amenityId: pool.id,
      residentId: residentRohan.id,
      date: tomorrow,
      timeSlot: "07:00 - 08:00",
      status: "confirmed",
    },
    {
      amenityId: tennisCourt.id,
      residentId: residentMeera.id,
      date: tomorrow,
      timeSlot: "17:00 - 18:00",
      status: "confirmed",
    },
  ]);

  console.log("Seed complete.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
