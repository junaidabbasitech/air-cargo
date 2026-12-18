import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { airlinesTable } from "./airlines";
import { airportsTable } from "./airports";

export const airlineOperationsTable = pgTable("airline_operations", {
  id: serial("id").primaryKey(),
  airlineId: integer("airline_id")
    .notNull()
    .references(() => airlinesTable.id, { onDelete: "cascade" }),
  airportId: integer("airport_id").references(() => airportsTable.id, {
    onDelete: "cascade",
  }),
  firmsCode: text("firms_code"),
  iscAmount: text("isc_amount"),
  iscPayableAt: text("isc_payable_at"),
  iscPayableTo: text("isc_payable_to"),
  contactNumber: text("contact_number"),
  contactEmail: text("contact_email"),
  notes: text("notes"),
  lastUpdated: timestamp("last_updated", { withTimezone: true, mode: "date" })

// ================================================================
// AUDIT LOGGING SCHEMA (NEW)
// ================================================================

/**
 * Represents a structured audit event record.
 * This is designed to be immutable and highly searchable for compliance and debugging.
 */
export const auditLogsTable = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  // Who performed the action
  userId: integer("user_id").notNull(),
  // The entity/resource type affected (e.g., 'Booking', 'Flight')
  resourceType: text("resource_type").notNull(),
  // The specific instance of the resource (e.g., the UUID of the booking)
  resourceId: text("resource_id").notNull(),
  // The action performed (e.g., 'CREATED', 'UPDATED', 'DELETED', 'VIEWED')
  action: text("action").notNull(),
  // Timestamp of the event
  timestamp: timestamp("timestamp", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  // Details about the change: includes before/after state, request body, user input, etc.
  // Using JSONB is critical for querying specific fields within the log payload.
  details: text("details").notNull(),
}, (t) => {
  // Critical composite index for fast retrieval of user activities on a specific resource.
  return t.index("idx_resource_lookup", [t.column("resource_type"), t.column("resource_id"), t.column("timestamp")]);
});

// Create base insert schema and omit generated/auto columns
export const insertAuditLogSchema = createInsertSchema(
  auditLogsTable,
  {
    // Coerce incoming ISO date strings into native Date objects automatically
    timestamp: z.coerce.date().optional(),
  },
).omit({ id: true });

export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogsTable.$inferSelect;


// Create base insert schema and omit generated/auto columns
export const insertAirlineOperationSchema = createInsertSchema(
  airlineOperationsTable,
  {
    // Coerce incoming ISO date strings into native Date objects automatically
    lastUpdated: z.coerce.date().optional(),
    createdAt: z.coerce.date().optional(),
  },
).omit({ id: true });

export type InsertAirlineOperation = z.infer<
  typeof insertAirlineOperationSchema
>;
export type AirlineOperation = typeof airlineOperationsTable.$inferSelect;
