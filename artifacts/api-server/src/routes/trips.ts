import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  tripsTable,
  tripMembersTable,
  memberAvailabilityTable,
  destinationsTable,
} from "@workspace/db";
import {
  CreateTripBody,
  UpdateTripBody,
  UpdateTripParams,
  GetTripParams,
  ListTripMembersParams,
  InviteMemberBody,
  InviteMemberParams,
  UpdateMemberRsvpParams,
  UpdateMemberRsvpBody,
  UpdateMemberBookingParams,
  UpdateMemberBookingBody,
  GetTripAvailabilityParams,
  SubmitAvailabilityBody,
  SubmitAvailabilityParams,
  ListDestinationsParams,
  AddDestinationBody,
  AddDestinationParams,
  VoteForDestinationParams,
  VoteForDestinationBody,
  ConfirmDestinationParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function formatTrip(trip: typeof tripsTable.$inferSelect, members: (typeof tripMembersTable.$inferSelect)[], destinations: (typeof destinationsTable.$inferSelect)[]) {
  const confirmedCount = members.filter(m => m.rsvpStatus === "yes").length;
  const fullyBookedCount = members.filter(m => m.bookingStatus === "fully_booked").length;
  return {
    id: trip.id,
    name: trip.name,
    description: trip.description,
    stage: trip.stage,
    organizerName: trip.organizerName,
    startDate: trip.startDate,
    endDate: trip.endDate,
    destination: trip.destination,
    bookingDeadline: trip.bookingDeadline,
    memberCount: members.length,
    confirmedCount,
    fullyBookedCount,
    createdAt: trip.createdAt.toISOString(),
  };
}

function formatMember(m: typeof tripMembersTable.$inferSelect) {
  return {
    id: m.id,
    tripId: m.tripId,
    name: m.name,
    email: m.email,
    phone: m.phone,
    rsvpStatus: m.rsvpStatus,
    bookingStatus: m.bookingStatus,
    isOrganizer: m.isOrganizer,
    createdAt: m.createdAt.toISOString(),
  };
}

function formatDestination(d: typeof destinationsTable.$inferSelect) {
  let voters: string[] = [];
  try { voters = JSON.parse(d.voters); } catch {}
  return {
    id: d.id,
    tripId: d.tripId,
    name: d.name,
    description: d.description,
    imageUrl: d.imageUrl,
    voteCount: voters.length,
    voters,
    isConfirmed: d.isConfirmed,
    createdAt: d.createdAt.toISOString(),
  };
}

// GET /trips
router.get("/trips", async (_req, res) => {
  const trips = await db.select().from(tripsTable).orderBy(sql`${tripsTable.createdAt} desc`);
  const result = await Promise.all(trips.map(async (trip) => {
    const members = await db.select().from(tripMembersTable).where(eq(tripMembersTable.tripId, trip.id));
    const destinations = await db.select().from(destinationsTable).where(eq(destinationsTable.tripId, trip.id));
    return formatTrip(trip, members, destinations);
  }));
  res.json(result);
});

// POST /trips
router.post("/trips", async (req, res) => {
  const body = CreateTripBody.parse(req.body);
  const [trip] = await db.insert(tripsTable).values({
    name: body.name,
    description: body.description,
    organizerName: body.organizerName,
    stage: "interest",
  }).returning();
  // Add organizer as first member
  await db.insert(tripMembersTable).values({
    tripId: trip.id,
    name: body.organizerName,
    isOrganizer: true,
    rsvpStatus: "yes",
    bookingStatus: "not_booked",
  });
  const members = await db.select().from(tripMembersTable).where(eq(tripMembersTable.tripId, trip.id));
  res.status(201).json(formatTrip(trip, members, []));
});

// GET /trips/:tripId
router.get("/trips/:tripId", async (req, res) => {
  const { tripId } = GetTripParams.parse({ tripId: Number(req.params.tripId) });
  const [trip] = await db.select().from(tripsTable).where(eq(tripsTable.id, tripId));
  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }
  const members = await db.select().from(tripMembersTable).where(eq(tripMembersTable.tripId, tripId));
  const destinations = await db.select().from(destinationsTable).where(eq(destinationsTable.tripId, tripId));
  res.json({
    ...formatTrip(trip, members, destinations),
    members: members.map(formatMember),
    destinations: destinations.map(formatDestination),
  });
});

// PATCH /trips/:tripId
router.patch("/trips/:tripId", async (req, res) => {
  const { tripId } = UpdateTripParams.parse({ tripId: Number(req.params.tripId) });
  const body = UpdateTripBody.parse(req.body);
  const updates: Partial<typeof tripsTable.$inferInsert> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.description !== undefined) updates.description = body.description;
  if (body.stage !== undefined) updates.stage = body.stage;
  if (body.startDate !== undefined) updates.startDate = body.startDate;
  if (body.endDate !== undefined) updates.endDate = body.endDate;
  if (body.destination !== undefined) updates.destination = body.destination;
  if (body.bookingDeadline !== undefined) updates.bookingDeadline = body.bookingDeadline;
  const [trip] = await db.update(tripsTable).set(updates).where(eq(tripsTable.id, tripId)).returning();
  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }
  const members = await db.select().from(tripMembersTable).where(eq(tripMembersTable.tripId, tripId));
  const destinations = await db.select().from(destinationsTable).where(eq(destinationsTable.tripId, tripId));
  res.json(formatTrip(trip, members, destinations));
});

// GET /trips/:tripId/members
router.get("/trips/:tripId/members", async (req, res) => {
  const { tripId } = ListTripMembersParams.parse({ tripId: Number(req.params.tripId) });
  const members = await db.select().from(tripMembersTable).where(eq(tripMembersTable.tripId, tripId));
  res.json(members.map(formatMember));
});

// POST /trips/:tripId/members
router.post("/trips/:tripId/members", async (req, res) => {
  const { tripId } = InviteMemberParams.parse({ tripId: Number(req.params.tripId) });
  const body = InviteMemberBody.parse(req.body);
  const [member] = await db.insert(tripMembersTable).values({
    tripId,
    name: body.name,
    email: body.email,
    phone: body.phone,
    rsvpStatus: "pending",
    bookingStatus: "not_booked",
    isOrganizer: false,
  }).returning();
  res.status(201).json(formatMember(member));
});

// PATCH /trips/:tripId/members/:memberId/rsvp
router.patch("/trips/:tripId/members/:memberId/rsvp", async (req, res) => {
  const { tripId, memberId } = UpdateMemberRsvpParams.parse({
    tripId: Number(req.params.tripId),
    memberId: Number(req.params.memberId),
  });
  const body = UpdateMemberRsvpBody.parse(req.body);
  const [member] = await db.update(tripMembersTable)
    .set({ rsvpStatus: body.rsvpStatus })
    .where(eq(tripMembersTable.id, memberId))
    .returning();
  if (!member) {
    res.status(404).json({ error: "Member not found" });
    return;
  }
  res.json(formatMember(member));
});

// PATCH /trips/:tripId/members/:memberId/booking
router.patch("/trips/:tripId/members/:memberId/booking", async (req, res) => {
  const { tripId, memberId } = UpdateMemberBookingParams.parse({
    tripId: Number(req.params.tripId),
    memberId: Number(req.params.memberId),
  });
  const body = UpdateMemberBookingBody.parse(req.body);
  const [member] = await db.update(tripMembersTable)
    .set({ bookingStatus: body.bookingStatus })
    .where(eq(tripMembersTable.id, memberId))
    .returning();
  if (!member) {
    res.status(404).json({ error: "Member not found" });
    return;
  }
  res.json(formatMember(member));
});

// GET /trips/:tripId/availability
router.get("/trips/:tripId/availability", async (req, res) => {
  const { tripId } = GetTripAvailabilityParams.parse({ tripId: Number(req.params.tripId) });
  const submissions = await db.select().from(memberAvailabilityTable)
    .where(eq(memberAvailabilityTable.tripId, tripId));
  const members = await db.select().from(tripMembersTable)
    .where(eq(tripMembersTable.tripId, tripId));

  const submittedMemberIds = new Set(submissions.map(s => s.memberId));
  const pendingMembers = members
    .filter(m => m.rsvpStatus === "yes" && !submittedMemberIds.has(m.id))
    .map(m => m.name);

  // Compute overlapping dates
  const dateSets = submissions.map(s => {
    try { return new Set(JSON.parse(s.availableDates) as string[]); } catch { return new Set<string>(); }
  });

  let overlappingDates: string[] = [];
  if (dateSets.length > 0) {
    const first = dateSets[0];
    const overlap = [...first].filter(date => dateSets.every(set => set.has(date)));
    overlappingDates = overlap.sort();
  }

  const memberMap = Object.fromEntries(members.map(m => [m.id, m.name]));
  const formattedSubmissions = submissions.map(s => {
    let dates: string[] = [];
    try { dates = JSON.parse(s.availableDates); } catch {}
    return {
      id: s.id,
      tripId: s.tripId,
      memberId: s.memberId,
      memberName: memberMap[s.memberId] ?? "Unknown",
      availableDates: dates,
      submittedAt: s.submittedAt.toISOString(),
    };
  });

  res.json({ submissions: formattedSubmissions, overlappingDates, pendingMembers });
});

// POST /trips/:tripId/availability
router.post("/trips/:tripId/availability", async (req, res) => {
  const { tripId } = SubmitAvailabilityParams.parse({ tripId: Number(req.params.tripId) });
  const body = SubmitAvailabilityBody.parse(req.body);

  // Upsert availability (delete old, insert new)
  await db.delete(memberAvailabilityTable)
    .where(eq(memberAvailabilityTable.memberId, body.memberId));

  const [avail] = await db.insert(memberAvailabilityTable).values({
    tripId,
    memberId: body.memberId,
    availableDates: JSON.stringify(body.availableDates),
  }).returning();

  const [member] = await db.select().from(tripMembersTable).where(eq(tripMembersTable.id, body.memberId));
  res.status(201).json({
    id: avail.id,
    tripId: avail.tripId,
    memberId: avail.memberId,
    memberName: member?.name ?? "Unknown",
    availableDates: body.availableDates,
    submittedAt: avail.submittedAt.toISOString(),
  });
});

// GET /trips/:tripId/destinations
router.get("/trips/:tripId/destinations", async (req, res) => {
  const { tripId } = ListDestinationsParams.parse({ tripId: Number(req.params.tripId) });
  const destinations = await db.select().from(destinationsTable)
    .where(eq(destinationsTable.tripId, tripId));
  res.json(destinations.map(formatDestination));
});

// POST /trips/:tripId/destinations
router.post("/trips/:tripId/destinations", async (req, res) => {
  const { tripId } = AddDestinationParams.parse({ tripId: Number(req.params.tripId) });
  const body = AddDestinationBody.parse(req.body);
  const [dest] = await db.insert(destinationsTable).values({
    tripId,
    name: body.name,
    description: body.description,
    imageUrl: body.imageUrl,
    voters: "[]",
    isConfirmed: false,
  }).returning();
  res.status(201).json(formatDestination(dest));
});

// POST /trips/:tripId/destinations/:destinationId/vote
router.post("/trips/:tripId/destinations/:destinationId/vote", async (req, res) => {
  const { tripId, destinationId } = VoteForDestinationParams.parse({
    tripId: Number(req.params.tripId),
    destinationId: Number(req.params.destinationId),
  });
  const body = VoteForDestinationBody.parse(req.body);

  const [dest] = await db.select().from(destinationsTable).where(eq(destinationsTable.id, destinationId));
  if (!dest) {
    res.status(404).json({ error: "Destination not found" });
    return;
  }

  let voters: string[] = [];
  try { voters = JSON.parse(dest.voters); } catch {}

  if (!voters.includes(body.memberName)) {
    voters.push(body.memberName);
  }

  const [updated] = await db.update(destinationsTable)
    .set({ voters: JSON.stringify(voters) })
    .where(eq(destinationsTable.id, destinationId))
    .returning();
  res.json(formatDestination(updated));
});

// POST /trips/:tripId/destinations/:destinationId/confirm
router.post("/trips/:tripId/destinations/:destinationId/confirm", async (req, res) => {
  const { tripId, destinationId } = ConfirmDestinationParams.parse({
    tripId: Number(req.params.tripId),
    destinationId: Number(req.params.destinationId),
  });

  const [dest] = await db.select().from(destinationsTable).where(eq(destinationsTable.id, destinationId));
  if (!dest) {
    res.status(404).json({ error: "Destination not found" });
    return;
  }

  // Unconfirm all others
  await db.update(destinationsTable)
    .set({ isConfirmed: false })
    .where(eq(destinationsTable.tripId, tripId));

  // Confirm selected
  await db.update(destinationsTable)
    .set({ isConfirmed: true })
    .where(eq(destinationsTable.id, destinationId));

  // Update trip destination and advance stage
  const [trip] = await db.update(tripsTable)
    .set({ destination: dest.name, stage: "booking" })
    .where(eq(tripsTable.id, tripId))
    .returning();

  const members = await db.select().from(tripMembersTable).where(eq(tripMembersTable.tripId, tripId));
  const destinations = await db.select().from(destinationsTable).where(eq(destinationsTable.tripId, tripId));
  res.json(formatTrip(trip, members, destinations));
});

export default router;
