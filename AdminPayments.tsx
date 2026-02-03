import React, { useState } from 'react';
import { Payment } from '../../types';
import { approvePayment, rejectPayment } from '../../utils/storage';

interface AdminPaymentsProps {
  payments: Payment[];
  refreshData: () => void;
}

const AdminPayments: React.FC<AdminPaymentsProps> = ({ payments, refreshData }) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [search, setSearch] = useState('');

  const handleAction = (id: string, action: 'approve' | 'reject') => {
    if(action === 'approve') approvePayment(id);
    else rejectPayment(id);
    refreshData();
  };

  const filteredPayments = payments
    .filter(p => filter === 'all' ? true : p.status === filter)
    .filter(p => 
        p.transactionId.toLowerCase().includes(search.toLowerCase()) ||
        p.mobileNumber.includes(search) ||
        p.email.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
         <h2 className="text-xl font-bold dark:text-white">Payment Requests</h2>
         <div className="flex gap-2">
            <input 
                placeholder="Search TrxID, Mobile..." 
                className="px-3 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                value={search}
                onChange={e => setSearch(e.target.value)}
            />
            <select 
                className="px-3 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
            >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
            </select>
         </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Trx ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Method</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Contact Info</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {filteredPayments.map(payment => (
              <tr key={payment.id}>
                <td className="px-4 py-4 whitespace-nowrap text-gray-900 dark:text-white font-mono text-sm font-bold">{payment.transactionId}</td>
                <td className="px-4 py-4 whitespace-nowrap text-gray-500 dark:text-gray-400 text-sm">{payment.method}</td>
                <td className="px-4 py-4 whitespace-nowrap text-gray-500 dark:text-gray-400 text-xs">
                    <div className="font-semibold text-gray-700 dark:text-gray-300">{payment.mobileNumber}</div>
                    <div className="text-gray-400">{payment.email}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-gray-900 dark:text-white font-bold">৳{payment.amount}</td>
                <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${payment.status === 'approved' ? 'bg-green-100 text-green-800' : payment.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {payment.status}
                    </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm">
                    {payment.status === 'pending' && (
                        <div className="flex gap-2">
                            <button onClick={() => handleAction(payment.id, 'approve')} className="text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-xs">Approve</button>
                            <button onClick={() => handleAction(payment.id, 'reject')} className="text-white bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-xs">Reject</button>
                        </div>
                    )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPayments;