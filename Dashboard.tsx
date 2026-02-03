import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getCourseById, saveSupportTicket } from '../utils/storage';
import { Course, SupportTicket } from '../types';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  
  // Support Form State
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [supportSent, setSupportSent] = useState(false);

  useEffect(() => {
    if (user && user.enrolledCourseIds) {
      const courses = user.enrolledCourseIds
        .map(id => getCourseById(id))
        .filter((c): c is Course => c !== undefined);
      setEnrolledCourses(courses);
    }
  }, [user]);

  const handleSupportSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(!user) return;
      
      saveSupportTicket({
          userId: user.id,
          userName: user.name,
          subject,
          message,
          status: 'open'
      });
      
      setSubject('');
      setMessage('');
      setSupportSent(true);
      setTimeout(() => setSupportSent(false), 3000);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Welcome Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 mb-8 border border-gray-100 dark:border-gray-700">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back, <span className="text-brand-600">{user.name}</span>!
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            You are enrolled in <span className="font-semibold">{enrolledCourses.length}</span> courses. Keep learning!
          </p>
        </div>

        {/* Enrolled Courses List */}
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Your Courses</h2>
        
        {enrolledCourses.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 mb-12">
            <i className="fas fa-book-open text-gray-400 text-5xl mb-4"></i>
            <p className="text-gray-500 dark:text-gray-400 text-lg mb-6">You haven't enrolled in any courses yet.</p>
            <Link to="/courses" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-brand-600 hover:bg-brand-700 transition-colors">
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {enrolledCourses.map(course => (
              <div key={course.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border border-gray-100 dark:border-gray-700 flex flex-col">
                <img src={course.thumbnail} alt={course.title} className="h-40 w-full object-cover" />
                <div className="p-5 flex-1 flex flex-col">
                   <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{course.title}</h3>
                   <div className="mt-auto pt-4">
                     <button className="w-full flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-brand-600 hover:bg-brand-700 transition-colors">
                       <i className="fas fa-play mr-2"></i> Continue Learning
                     </button>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Support System */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4"><i className="fas fa-headset mr-2 text-brand-500"></i> Support Center</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Having issues? Send a message to our admin team.</p>
            
            {supportSent ? (
                <div className="bg-green-100 text-green-800 p-4 rounded-lg text-center">
                    <i className="fas fa-check-circle mr-2"></i> Message sent successfully!
                </div>
            ) : (
                <form onSubmit={handleSupportSubmit} className="space-y-4 max-w-2xl">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Subject</label>
                        <input 
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
                            required
                            placeholder="e.g. Payment Issue, Course Access"
                            value={subject}
                            onChange={e => setSubject(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Message</label>
                        <textarea 
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white h-32"
                            required
                            placeholder="Describe your issue in detail..."
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="bg-brand-600 text-white px-6 py-2 rounded hover:bg-brand-700">Send Message</button>
                </form>
            )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;