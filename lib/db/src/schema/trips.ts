import { pgTable, serial, text, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tripsTable = pgTable("trips", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  stage: text("stage").notNull().default("interest"),
  organizerName: text("organizer_name").notNull(),
  startDate: text("start_date"),
  endDate: text("end_date"),
  destination: text("destination"),
  bookingDeadline: text("booking_deadline"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTripSchema = createInsertSchema(tripsTable).omit({ id: true, createdAt: true });
export type InsertTrip = z.infer<typeof insertTripSchema>;
export type Trip = typeof tripsTable.$inferSelect;

export const tripMembersTable = pgTable("trip_members", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id").notNull().references(() => tripsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  rsvpStatus: text("rsvp_status").notNull().default("pending"),
  bookingStatus: text("booking_status").notNull().default("not_booked"),
  isOrganizer: boolean("is_organizer").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTripMemberSchema = createInsertSchema(tripMembersTable).omit({ id: true, createdAt: true });
export type InsertTripMember = z.infer<typeof insertTripMemberSchema>;
export type TripMember = typeof tripMembersTable.$inferSelect;

export const memberAvailabilityTable = pgTable("member_availability", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id").notNull().references(() => tripsTable.id, { onDelete: "cascade" }),
  memberId: integer("member_id").notNull().references(() => tripMembersTable.id, { onDelete: "cascade" }),
  availableDates: text("available_dates").notNull().default("[]"),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
});

export const insertMemberAvailabilitySchema = createInsertSchema(memberAvailabilityTable).omit({ id: true, submittedAt: true });
export type InsertMemberAvailability = z.infer<typeof insertMemberAvailabilitySchema>;
export type MemberAvailability = typeof memberAvailabilityTable.$inferSelect;

export const destinationsTable = pgTable("destinations", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id").notNull().references(() => tripsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  voters: text("voters").notNull().default("[]"),
  isConfirmed: boolean("is_confirmed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDestinationSchema = createInsertSchema(destinationsTable).omit({ id: true, createdAt: true });
export type InsertDestination = z.infer<typeof insertDestinationSchema>;
export type Destination = typeof destinationsTable.$inferSelect;
