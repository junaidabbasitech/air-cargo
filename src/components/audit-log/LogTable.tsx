/**
 * @fileoverview The main, presentational component for displaying the paginated audit log table.
 * @module LogTable
 */

import React from 'react';
import { useAuditLogContext } from './useAuditLogContext';
import { AuditLogSummary } from './types';

/**
 * Placeholder component for rendering a single row in the audit log table.
 * Should be memoized or optimized for rendering large datasets.
 * @param {AuditLogSummary} log - The data for the row.
 */
const LogRow: React.FC<{ log: AuditLogSummary }> = React.memo(({ log }) => {
  // Helper function to format the timestamp for display
  const formatDate = (timestamp: string) => {
    try {
      return new Date(timestamp).toLocaleString();
    } catch (e) {
      return timestamp;
    }
  };

  return (
    <tr className="hover:bg-gray-50 transition duration-150 cursor-pointer" onClick={() => {
      // In a real app, this click would trigger a modal open with the log.id
      console.log("Opening detail modal for:", log.id);
    }}>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{log.resourceType}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.resourceId}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.action}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(log.timestamp)}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {log.actor?.name || 'Unknown'} ({log.actor?.id})
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 max-w-xs truncate">{log.detailsSummary}</td>
    </tr>
  );
};

// Ensure React.memo is used to optimize rendering of rows
LogRow.displayName = 'LogRow';

/**
 * Main component responsible for rendering the entire paginated table view.
 * This component connects to the context state.
 */
const LogTable: React.FC = () => {
  const { logs, isLoading, error, totalPages, filters } = useAuditLogContext();

  if (isLoading && logs.length === 0) {
    return <div className="p-6 text-center text-lg text-blue-600">Loading audit records...</div>;
  }

  if (error) {
    return <div className="p-6 text-center text-red-600 font-semibold">Error Loading Logs: {error}</div>;
  }

  if (logs.length === 0 && !isLoading) {
    return <div className="p-6 text-center text-gray-500">No audit records found matching the current filters.</div>;
  }

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resource Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resource ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details Summary</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {logs.map((log) => (
              <LogRow key={log.id} log={log} />
            ))}
          </tbody>
        </table>
      </div>
      {/* Pagination Placeholder */}
      <div className="p-4 text-sm text-gray-700 border-t flex justify-between items-center">
        <span>Showing {logs.length} records on Page {filters.page} of {totalPages}</span>
        {/* Pagination controls will be wired up here */}
        <button
            onClick={() => console.log("Next Page Clicked")}
            disabled={isLoading}
            className="px-4 py-2 text-sm border rounded disabled:opacity-50"
        >
            Next Page
        </button>
      </div>
    </div>
  );
};

export default LogTable;
