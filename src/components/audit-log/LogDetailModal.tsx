/**
 * @fileoverview Modal component to display the full, detailed context of a single audit log entry.
 * @module LogDetailModal
 */

import React, { useEffect, useState } from 'react';
import { useAuditLogContext } from './useAuditLogContext';
import { AuditLogSummary } from './types';
import Modal from 'react-modal';

// Placeholder for the API call that fetches deep details
// In a real app, this would use the logId to fetch the full JSONB payload.
const fetchLogDetailApi = async (logId: string): Promise<any> => {
  console.log(`[API Mock] Fetching detailed log for ID: ${logId}...`);
  await new Promise(resolve => setTimeout(resolve, 300)); // Simulate latency

  // Mocking a full detail object
  return {
    id: logId,
    timestamp: new Date().toISOString(),
    actor: { id: 1, name: 'Admin User', email: 'admin@example.com' },
    action: 'UPDATED',
    targetEntity: {
        id: 'res-123',
        name: 'Sample Entity Name',
        type: 'ExampleResource'
    },
    metadata: {
        changes: {
            original: { fieldA: 'old_val', fieldB: 100 },
            new: { fieldA: 'new_val', fieldB: 150 }
        },
        // Replicating the raw details structure for complete transparency
        rawPayload: {
            source: "API Call",
            userContext: "Admin user via dashboard UI",
            systemMetadata: {
                request_ip: "192.168.1.1",
                correlation_id: "xyz-abc-123"
            }
        }
    }
  };
};


/**
 * The modal component for viewing detailed audit log records.
 * @param {object} props - Props containing necessary context and visibility flags.
 */
const LogDetailModal: React.FC<{ isOpen: boolean; onRequestClose: () => void }> = ({ isOpen, onRequestClose }) => {
  const { selectedLogId, setSelectedLogId } = useAuditLogContext();
  const [detailData, setDetailData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Effect hook to run whenever the selectedLogId changes
  useEffect(() => {
    if (selectedLogId) {
      loadDetails(selectedLogId);
    } else {
      setDetailData(null);
      setError(null);
    }
  }, [selectedLogId]);

  const loadDetails = useCallback(async (logId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchLogDetailApi(logId);
      setDetailData(data);
    } catch (e) {
      setError("Failed to load detailed audit log.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  if (!isOpen) return null;

  // Simple visual fallback for the modal structure
  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      status="modal"
      contentClassName="h-full w-full p-0 overflow-y-auto"
      overlayClassName="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
    >
      <div className="bg-white p-8 max-w-4xl w-full shadow-2xl relative">
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl"
          onClick={onRequestClose}
        >
          &times;
        </button>

        <h2 className="text-2xl font-bold text-indigo-700 mb-6">
          Audit Log Detail: {selectedLogId}
        </h2>

        {isLoading ? (
          <div className="text-center py-12 text-lg text-indigo-600">Loading detailed log payload...</div >
        ) : error ? (
          <div className="text-center py-12 text-lg text-red-600">{error}</div >
        ) : (
          <div className="space-y-6">
            {/* Summary Section */}
            <section className="border-b pb-4 mb-4">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Summary</h3>
                <p><strong className="text-gray-700">Action:</strong> {detailData?.action}</p>
                <p><strong className="text-gray-700">Resource:</strong> {detailData?.targetEntity?.name || 'N/A'} ({detailData?.targetEntity?.type})</p>
                <p><strong className="text-gray-700">Timestamp:</strong> {new Date(detailData?.timestamp || Date.now()).toLocaleString()}</p>
            </section>

            {/* Full Details Section */}
            <section>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Full Context Payload</h3>
                <pre className="bg-gray-100 p-4 rounded-lg text-sm whitespace-pre-wrap break-words">
                    {JSON.stringify(detailData, null, 2)}
                </pre>
            </section>
          </div >
        </div >
      </div >
    </Modal>
  );
};

export default LogDetailModal;