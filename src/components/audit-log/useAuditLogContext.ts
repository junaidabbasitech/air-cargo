/**
 * @fileoverview Context hook for managing audit log state, filters, and data fetching logic.
 * @module useAuditLogContext
 */

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { AuditLogSummary, SearchFilters, PaginatedResult } from './types';
import { fetchAuditLogsApi } from '@/api/auditLogApi'; // Placeholder for the actual API call function

// --- Context Setup ---
interface AuditLogContextType {
  filters: SearchFilters;
  logs: AuditLogSummary[];
  totalPages: number;
  isLoading: boolean;
  error: string | null;
  setFilters: (filters: Partial<SearchFilters>) => void;
  fetchLogs: (filters: SearchFilters) => Promise<void>;
}

const AuditLogContext = createContext<AuditLogContextType | undefined>(undefined);

/**
 * Custom hook to consume the audit log state and logic.
 * @returns {AuditLogContextType}
 */
export const useAuditLogContext = () => {
  const context = useContext(AuditLogContext);
  if (!context) {
    throw new Error('useAuditLogContext must be used within an AuditLogProvider');
  }
  return context;
};

/**
 * Provider component that wraps the Audit Log Dashboard.
 * Manages the global state for search, filters, and fetched results.
 * @param {React.ReactNode} children - The child components to wrap (e.g., LogTable).
 */
export const AuditLogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Initialize State
  const [filters, setFilters] = useState<SearchFilters>({
    searchQuery: '',
    startDate: null,
    endDate: null,
    logType: undefined,
    actorId: undefined,
    page: 1,
    limit: 25,
  });
  const [logs, setLogs] = useState<AuditLogSummary[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 2. Data Fetching Logic
  const fetchLogs = useCallback(async (currentFilters: SearchFilters) => {
    setIsLoading(true);
    setError(null);
    try {
      // In a real application, this would call the actual API wrapper function
      const result: PaginatedResult = await fetchAuditLogsApi(currentFilters);

      setLogs(result.logs);
      setTotalPages(result.totalPages);
    } catch (e) {
      console.error("Failed to fetch audit logs:", e);
      setError("Failed to load audit logs. Please check connectivity or try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 3. State Update Handler
  const handleSetFilters = useCallback((newFilters: Partial<SearchFilters>) => {
    // Reset page to 1 and merge new filters
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
    // Re-fetch logs when filters change
    fetchLogs({...filters, ...newFilters});
  }, [fetchLogs, filters]);

  // 4. Initial Load Effect
  useEffect(() => {
    fetchLogs(filters);
  }, [fetchLogs, filters]);

  const contextValue = {
    filters,
    logs,
    totalPages,
    isLoading,
    error,
    setFilters: handleSetFilters,
    fetchLogs,
  };

  return (
    <AuditLogContext.Provider value={contextValue}>
      {children}
    </AuditLogContext.Provider>
  );
};
