import React, { useState } from 'react';
import { Poll } from '../../types';
import { savePoll, deletePoll } from '../../utils/storage';

interface AdminPollsProps {
  polls: Poll[];
  refreshData: () => void;
}

const AdminPolls: React.FC<AdminPollsProps> = ({ polls, refreshData }) => {
  const [isAddingPoll, setIsAddingPoll] = useState(false);
  const [newPollQuestion, setNewPollQuestion] = useState('');
  const [newPollOptions, setNewPollOptions] = useState('');

  const handleAddPoll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPollQuestion || !newPollOptions) return;
    const options = newPollOptions.split(',').map(opt => ({
      id: Math.random().toString(36).substr(2, 5),
      text: opt.trim(),
      votes: 0
    })).filter(o => o.text);
    
    savePoll({
      question: newPollQuestion,
      options: options,
      isActive: true,
    });
    
    setIsAddingPoll(false);
    setNewPollQuestion('');
    setNewPollOptions('');
    refreshData();
  };

  const handleDeletePoll = (id: string) => {
    deletePoll(id);
    refreshData();
  };

  return (
    <div>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Voting & Polls</h2>
            <button onClick={() => setIsAddingPoll(!isAddingPoll)} className="bg-brand-600 text-white px-4 py-2 rounded-md hover:bg-brand-700">
                {isAddingPoll ? 'Cancel' : 'Create Poll'}
            </button>
        </div>

        {isAddingPoll && (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-8">
            <form onSubmit={handleAddPoll} className="space-y-4">
                <input className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600" placeholder="Poll Question" value={newPollQuestion} onChange={e => setNewPollQuestion(e.target.value)} required />
                <input className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600" placeholder="Options (comma separated, e.g. Yes, No)" value={newPollOptions} onChange={e => setNewPollOptions(e.target.value)} required />
                <button type="submit" className="bg-brand-600 text-white py-2 px-6 rounded hover:bg-brand-700">Create Poll</button>
            </form>
            </div>
        )}

        <div className="space-y-4">
            {polls.map(poll => (
            <div key={poll.id} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700 relative">
                <h3 className="font-bold text-lg mb-4 dark:text-white">{poll.question}</h3>
                <div className="space-y-2">
                {poll.options.map(opt => (
                    <div key={opt.id} className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-300">
                        <span>{opt.text}</span>
                        <span className="font-bold bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{opt.votes} votes</span>
                    </div>
                ))}
                </div>
                <button onClick={() => handleDeletePoll(poll.id)} className="absolute top-4 right-4 text-red-500 hover:text-red-700"><i className="fas fa-trash"></i></button>
            </div>
            ))}
            {polls.length === 0 && <p className="text-gray-500">No active polls.</p>}
        </div>
    </div>
  );
};

export default AdminPolls;