import React, { useState } from 'react';
import { SupportTicket } from '../../types';

interface AdminSupportProps {
  tickets: SupportTicket[];
}

const AdminSupport: React.FC<AdminSupportProps> = ({ tickets }) => {
  return (
    <div className="space-y-4">
        <h2 className="text-xl font-bold dark:text-white">Support Messages</h2>
        {tickets.length === 0 ? <p className="text-gray-500">No support tickets yet.</p> : (
            <div className="grid gap-4">
                {tickets.map(ticket => (
                    <div key={ticket.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h3 className="font-bold text-lg dark:text-white">{ticket.subject}</h3>
                                <p className="text-xs text-gray-500">From: {ticket.userName} | {new Date(ticket.createdAt).toLocaleDateString()}</p>
                            </div>
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">{ticket.status}</span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 p-3 rounded">{ticket.message}</p>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

export default AdminSupport;