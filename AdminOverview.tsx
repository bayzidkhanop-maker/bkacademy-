import React, { useState } from 'react';
import { User, Course, Payment, SupportTicket, Message } from '../../types';
import { saveMessage } from '../../utils/storage';

interface AdminOverviewProps {
  users: User[];
  courses: Course[];
  payments: Payment[];
  tickets: SupportTicket[];
  messages: Message[];
  refreshData: () => void;
}

const AdminOverview: React.FC<AdminOverviewProps> = ({ users, courses, payments, tickets, messages, refreshData }) => {
  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = () => {
    if(!newMessage) return;
    saveMessage({
      text: newMessage,
      type: 'info'
    });
    setNewMessage('');
    refreshData();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <p className="text-gray-500 text-sm">Total Users</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{users.length}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <p className="text-gray-500 text-sm">Total Courses</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{courses.length}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <p className="text-gray-500 text-sm">Pending Payments</p>
            <p className="text-3xl font-bold text-yellow-600">{payments.filter(p => p.status === 'pending').length}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <p className="text-gray-500 text-sm">Open Tickets</p>
            <p className="text-3xl font-bold text-blue-600">{tickets.filter(t => t.status === 'open').length}</p>
          </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-bold mb-4 dark:text-white">Admin Announcements</h3>
          <div className="flex gap-2 mb-4">
            <input 
              className="flex-1 border rounded px-3 py-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
              placeholder="Send a message/notification to site..." 
              value={newMessage}
              onChange={e => setNewMessage(e.target.value)}
            />
            <button onClick={handleSendMessage} className="bg-brand-600 text-white px-4 rounded hover:bg-brand-700">Send</button>
          </div>
          <ul className="space-y-2 max-h-60 overflow-y-auto">
            {messages.map(msg => (
                <li key={msg.id} className="text-sm p-3 bg-gray-50 dark:bg-gray-700 rounded text-gray-700 dark:text-gray-200">
                  <span className="text-xs text-gray-400 block">{new Date(msg.createdAt).toLocaleDateString()}</span>
                  {msg.text}
                </li>
            ))}
          </ul>
      </div>
    </div>
  );
};

export default AdminOverview;