
import React, { useState, useEffect } from 'react';
import { 
  getCourses, getUsers, getPayments, getSettings, getPosts, getMessages, getPolls, getSupportTickets, getCoupons, saveCoupon, deleteCoupon, saveSettings, deleteUser
} from '../utils/storage';
import { Course, User, Payment, SiteSettings, BlogPost, Message, Poll, SupportTicket, Coupon } from '../types';
import { useAuth } from '../context/AuthContext';
import SEO from '../components/SEO';

// Import Sub-Components
import AdminOverview from '../components/admin/AdminOverview';
import AdminCourses from '../components/admin/AdminCourses';
import AdminUsers from '../components/admin/AdminUsers';
import AdminPayments from '../components/admin/AdminPayments';
import AdminBlog from '../components/admin/AdminBlog';
import AdminPolls from '../components/admin/AdminPolls';
import AdminSupport from '../components/admin/AdminSupport';
import AdminSettings from '../components/admin/AdminSettings';
import AdminLogs from '../components/admin/AdminLogs';

const AdminDashboard: React.FC = () => {
  const { changeAdminDetails } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'courses' | 'users' | 'payments' | 'blog' | 'polls' | 'support' | 'settings' | 'logs' | 'system' | 'account'>('dashboard');
  const [settings, setSettings] = useState<SiteSettings>(getSettings());
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile sidebar toggle
  
  // Data State
  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  // Account Form
  const [creds, setCreds] = useState({ email: '', password: '' });
  const [accMsg, setAccMsg] = useState('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setCourses(getCourses());
    setUsers(getUsers());
    setPayments(getPayments());
    setSettings(getSettings());
    setPosts(getPosts());
    setMessages(getMessages());
    setPolls(getPolls());
    setTickets(getSupportTickets());
    setCoupons(getCoupons());
  };

  const handleChangeAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if(changeAdminDetails(creds.email, creds.password)) {
        setAccMsg('Credentials updated successfully!');
        setCreds({email: '', password: ''});
    } else {
        setAccMsg('Failed to update credentials.');
    }
  };

  // System Controls
  const toggleMaintenance = () => {
      const newSettings = { ...settings, maintenanceMode: !settings.maintenanceMode };
      saveSettings(newSettings);
      setSettings(newSettings);
  };

  const [newCoupon, setNewCoupon] = useState({ code: '', discount: 10, expiry: '' });
  const handleAddCoupon = (e: React.FormEvent) => {
      e.preventDefault();
      saveCoupon({
          code: newCoupon.code.toUpperCase(),
          discountPercent: newCoupon.discount,
          expiryDate: newCoupon.expiry,
          usageCount: 0,
          isActive: true
      });
      setNewCoupon({ code: '', discount: 10, expiry: '' });
      refreshData();
  };

  const handleTabChange = (tab: any) => {
      setActiveTab(tab);
      setIsSidebarOpen(false); // Close sidebar on mobile after selection
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col md:flex-row relative">
      <SEO title="Admin Dashboard" />
      
      {/* Mobile Toggle Button */}
      <div className="md:hidden bg-white dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">Admin Panel</h2>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-gray-600 dark:text-gray-300">
              <i className={`fas ${isSidebarOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
      </div>

      {/* Sidebar Overlay */}
      {isSidebarOpen && <div className="fixed inset-0 bg-black/50 z-20 md:hidden" onClick={() => setIsSidebarOpen(false)}></div>}

      <aside className={`
          absolute md:relative inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out md:translate-x-0 h-full
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
         <div className="p-6 hidden md:block">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">Admin Panel</h2>
            <p className="text-xs text-gray-500 mt-1">Manage {settings.siteName}</p>
         </div>
         <nav className="px-4 space-y-2 pb-6 overflow-y-auto max-h-[calc(100vh-100px)] pt-4 md:pt-0">
            {[
              {id: 'dashboard', icon: 'fa-tachometer-alt', label: 'Overview'},
              {id: 'courses', icon: 'fa-book', label: 'Courses'},
              {id: 'users', icon: 'fa-users', label: 'Students'},
              {id: 'payments', icon: 'fa-credit-card', label: 'Payments'},
              {id: 'blog', icon: 'fa-newspaper', label: 'Blog & News'},
              {id: 'polls', icon: 'fa-poll', label: 'Voting System'},
              {id: 'support', icon: 'fa-headset', label: 'Support Tickets'},
              {id: 'logs', icon: 'fa-history', label: 'Activity Logs'},
              {id: 'system', icon: 'fa-server', label: 'System Health'},
              {id: 'settings', icon: 'fa-cog', label: 'Site Settings'},
              {id: 'account', icon: 'fa-user-shield', label: 'Admin Account'},
            ].map(item => (
               <button
                 key={item.id}
                 onClick={() => handleTabChange(item.id)}
                 className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === item.id ? 'bg-brand-50 text-brand-600 dark:bg-gray-700 dark:text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
               >
                 <i className={`fas ${item.icon} w-5 text-center`}></i>
                 {item.label}
               </button>
            ))}
         </nav>
      </aside>

      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-[calc(100vh-60px)] md:h-screen">
        {activeTab === 'dashboard' && <AdminOverview users={users} courses={courses} payments={payments} tickets={tickets} messages={messages} refreshData={refreshData} />}
        {activeTab === 'courses' && <AdminCourses courses={courses} refreshData={refreshData} />}
        {activeTab === 'users' && <AdminUsers users={users} />}
        {activeTab === 'payments' && <AdminPayments payments={payments} refreshData={refreshData} />}
        {activeTab === 'blog' && <AdminBlog posts={posts} refreshData={refreshData} />}
        {activeTab === 'polls' && <AdminPolls polls={polls} refreshData={refreshData} />}
        {activeTab === 'support' && <AdminSupport tickets={tickets} />}
        {activeTab === 'logs' && <AdminLogs />}
        {activeTab === 'settings' && <AdminSettings settings={settings} />}
        
        {activeTab === 'system' && (
            <div className="space-y-8 animate-fade-in">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-100 dark:border-gray-700">
                    <h3 className="text-xl font-bold mb-4 dark:text-white">Maintenance Control</h3>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <p className="font-medium dark:text-white">Maintenance Mode</p>
                            <p className="text-sm text-gray-500">Enable to block student access during updates.</p>
                        </div>
                        <button 
                            onClick={toggleMaintenance}
                            className={`px-4 py-2 rounded font-bold w-full sm:w-auto ${settings.maintenanceMode ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-white'}`}
                        >
                            {settings.maintenanceMode ? 'Enabled' : 'Disabled'}
                        </button>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-100 dark:border-gray-700">
                    <h3 className="text-xl font-bold mb-4 dark:text-white">Coupon Management</h3>
                    <form onSubmit={handleAddCoupon} className="flex flex-col sm:flex-row gap-4 mb-6">
                        <input className="border p-2 rounded w-full sm:w-32 dark:bg-gray-700 dark:text-white" placeholder="CODE" value={newCoupon.code} onChange={e => setNewCoupon({...newCoupon, code: e.target.value})} required />
                        <input className="border p-2 rounded w-full sm:w-24 dark:bg-gray-700 dark:text-white" type="number" placeholder="%" value={newCoupon.discount} onChange={e => setNewCoupon({...newCoupon, discount: Number(e.target.value)})} required />
                        <input className="border p-2 rounded w-full dark:bg-gray-700 dark:text-white" type="date" value={newCoupon.expiry} onChange={e => setNewCoupon({...newCoupon, expiry: e.target.value})} required />
                        <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-full sm:w-auto">Create</button>
                    </form>
                    
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-300">
                                <tr>
                                    <th className="p-3">Code</th>
                                    <th className="p-3">Discount</th>
                                    <th className="p-3">Expires</th>
                                    <th className="p-3">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y dark:divide-gray-700">
                                {coupons.map(c => (
                                    <tr key={c.id}>
                                        <td className="p-3 font-mono font-bold dark:text-white">{c.code}</td>
                                        <td className="p-3 dark:text-gray-300">{c.discountPercent}%</td>
                                        <td className="p-3 dark:text-gray-300">{c.expiryDate}</td>
                                        <td className="p-3">
                                            <button onClick={() => { deleteCoupon(c.id); refreshData(); }} className="text-red-500 hover:text-red-700"><i className="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'account' && (
           <div className="max-w-2xl bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
               <h2 className="text-2xl font-bold mb-6 dark:text-white">Admin Account</h2>
               <p className="mb-4 text-gray-600 dark:text-gray-300 text-sm">Update your admin login credentials here.</p>
               {accMsg && <div className="mb-4 p-2 bg-blue-100 text-blue-800 rounded text-sm">{accMsg}</div>}
               <form onSubmit={handleChangeAccount} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">New Email (Optional)</label>
                    <input className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:text-white" type="email" value={creds.email} onChange={e => setCreds({...creds, email: e.target.value})} placeholder="Leave blank to keep current" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">New Password (Optional)</label>
                    <input className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:text-white" type="password" value={creds.password} onChange={e => setCreds({...creds, password: e.target.value})} placeholder="Leave blank to keep current" />
                  </div>
                  <button type="submit" className="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700 w-full sm:w-auto">Update Credentials</button>
               </form>
           </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
