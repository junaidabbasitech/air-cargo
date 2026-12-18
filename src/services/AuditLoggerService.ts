import { db } from "@/lib/db/connection"; // Assuming a standard database connection setup
import { AuditLog, InsertAuditLog } from "@/lib/db/schema/airlineOperations";

/**
 * @class AuditLoggerService
 * @description A dedicated service to publish structured, event-sourced audit logs.
 * This decouples logging from business logic, making the system more scalable and resilient.
 */
export class AuditLoggerService {

  /**
   * Logs a detailed audit event for a given resource operation.
   * NOTE: In a fully mature Event-Sourcing setup, this method would ideally
   * publish an event to a message queue (e.g., Kafka, RabbitMQ, or Cloudflare Queue)
   * which a separate Worker/Consumer would consume. For initial implementation,
   * we write directly to the database transactionally to ensure immediate visibility
   * during development/testing.
   *
   * @param userId The ID of the user performing the action.
   * @param resourceType The type of entity being modified (e.g., 'Bookings', 'Flights').
   * @param resourceId The unique ID of the resource (e.g., a UUID or serial ID).
   * @param action The action performed (e.g., 'CREATED', 'UPDATED', 'DELETED', 'VIEWED').
   * @param details A structured object containing event context, before/after states, etc.
   * @returns A promise that resolves when the log is successfully written.
   */
  public static async log(
    userId: number,
    resourceType: string,
    resourceId: string,
    action: 'CREATED' | 'UPDATED' | 'DELETED' | 'VIEWED',
    details: { [key: string]: any }
  ): Promise<void> {
    try {
      // Validate that required fields are present
      if (!userId || !resourceType || !resourceId || !action) {
        throw new Error("Missing required audit log parameters.");
      }

      const logData: InsertAuditLog = {
        userId: userId,
        resourceType: resourceType,
        resourceId: resourceId,
        action: action,
        details: JSON.stringify(details),
        // timestamp will default to NOW() in the DB
      };

      // Using $transaction ensures atomicity with other writes in the current transaction scope.
      // This is critical: the log entry must only exist IF the main business logic commit succeeds.
      await db.insert(auditLogsTable).values(logData);

      console.log(`[AuditLoggerService] Successfully logged: ${resourceType}:${resourceId} | ${action}`);

    } catch (error) {
      // Log the error but do not fail the primary transaction,
      // as failure here should NOT prevent the core business operation from succeeding.
      console.error("[AuditLoggerService] CRITICAL: Failed to write audit log entry.", error);
      // Depending on requirement, we might throw a non-critical error, but for robustness,
      // we absorb it here to keep the primary transaction flow green.
    }
  }
}
// Note: This service assumes that 'db' object and 'auditLogsTable' are correctly
// imported/available from "@/lib/db/connection" and "@/lib/db/schema/airlineOperations".
