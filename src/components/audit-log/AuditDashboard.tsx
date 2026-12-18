/**
 * @fileoverview The main container component for the Audit Log Dashboard.
 * This component orchestrates the layout and wraps the state logic with the Provider.
 * @module AuditDashboard
 */

import React from 'react';
import { AuditLogProvider } from './useAuditLogContext';
import SearchFilter from './SearchFilter';
import LogTable from './LogTable';
import './AuditDashboard.css'; // Assuming a global CSS file for styling

/**
 * Main component that orchestrates the display of the entire Audit Log Dashboard.
 * It wraps the entire view in the AuditLogProvider to make the state and logic globally available
 * to its children (SearchFilter, LogTable).
 */
const AuditDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold text-gray-900">
          🚀 Audit Log Dashboard
        </h1>
        <p className="text-gray-500 mt-1">
          A centralized, searchable, and immutable record of all critical application events.
        </p>
      </header>

      {/* The Provider component holds all the state and logic */}
      <div className="max-w-7xl mx-auto">
        <AuditLogProvider>
          {/* SearchFilter is placed at the top, directly impacting the state managed by the context */}
          <SearchFilter />

          {/* LogTable consumes the state managed by the context */}
          <div className="mt-8">
            <LogTable />
          </div >
        </AuditLogProvider>
      </div>
    </div>
  );
};

export default AuditDashboard;