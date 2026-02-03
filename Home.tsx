
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCourses, getSettings, getPosts, getPolls, voteOnPoll } from '../utils/storage';
import { SiteSettings, BlogPost, Poll, UserRole } from '../types';
import { useAuth } from '../context/AuthContext';
import AsyncImage from '../components/AsyncImage';

const Home: React.FC = () => {
  const featuredCourses = getCourses().slice(0, 3);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [votedPolls, setVotedPolls] = useState<string[]>([]); 

  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    // Initial fetch
    setSettings(getSettings());
    setPosts(getPosts().slice(0, 3));
    setPolls(getPolls());

    // Listen for real-time updates from Admin Panel
    const handleSettingsUpdate = () => {
        setSettings(getSettings());
    };
    window.addEventListener('settingsUpdated', handleSettingsUpdate);

    return () => {
        window.removeEventListener('settingsUpdated', handleSettingsUpdate);
    };
  }, []);

  const handleVote = (pollId: string, optionId: string) => {
    if (votedPolls.includes(pollId)) return;
    
    const success = voteOnPoll(pollId, optionId);
    if (success) {
      setVotedPolls([...votedPolls, pollId]);
      setPolls(getPolls()); 
    }
  };

  return (
    <div className="animate-fade-in bg-gray-50 dark:bg-gray-900 min-h-screen">
      
      {/* 1. Modern App-Like Hero Section */}
      <div className="bg-white dark:bg-gray-800 pb-10 rounded-b-3xl shadow-sm border-b border-gray-100 dark:border-gray-700 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-brand-50/50 to-transparent dark:from-brand-900/10 pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-block py-1 px-3 rounded-full bg-brand-100 text-brand-700 text-xs font-bold uppercase tracking-wider mb-4">
              Learn • Grow • Succeed
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4">
              {settings?.siteName || 'BK Academy'}
            </h1>
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
              ষষ্ঠ শ্রেণী থেকে দ্বাদশ শ্রেণীর শিক্ষার্থীদের একাডেমিক শিক্ষা এবং ফ্রিল্যান্সিং স্কিল ডেভেলপমেন্টের জন্য একটি পূর্ণাঙ্গ প্ল্যাটফর্ম।
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link 
                to="/courses" 
                className="w-full sm:w-auto px-8 py-3 bg-brand-600 text-white rounded-full font-bold shadow-lg hover:bg-brand-700 hover:shadow-xl transition-all transform hover:-translate-y-1"
              >
                <i className="fas fa-play-circle mr-2"></i> Start Learning
              </Link>
              <a 
                href="https://youtube.com/@bayzidkhanacademyofficial?si=V6n-4f0lvoenX49i" 
                target="_blank" 
                rel="noreferrer"
                className="w-full sm:w-auto px-8 py-3 bg-red-600 text-white rounded-full font-bold shadow-lg hover:bg-red-700 hover:shadow-xl transition-all transform hover:-translate-y-1 flex items-center justify-center"
              >
                <i className="fab fa-youtube mr-2 text-xl"></i> Official Channel
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        
        {/* 2. Founder Spotlight (Dynamic Data) */}
        {settings?.founderInfo && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-6 md:p-8 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-100 dark:bg-brand-900 rounded-full blur-3xl opacity-50 -mr-10 -mt-10"></div>
                
                <div className="w-32 h-32 flex-shrink-0 relative">
                    <div className="w-full h-full rounded-full overflow-hidden border-4 border-white dark:border-gray-700 shadow-lg bg-gray-100">
                        {settings.founderInfo.avatar ? (
                            <AsyncImage src={settings.founderInfo.avatar} alt="Founder" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-400 flex items-center justify-center text-4xl text-gray-600">
                                <i className="fas fa-user-tie"></i>
                            </div>
                        )}
                    </div>
                    <div className="absolute bottom-1 right-1 bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full border-2 border-white dark:border-gray-800">
                        Founder
                    </div>
                </div>
                
                <div className="text-center md:text-left flex-1 relative z-10">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{settings.founderInfo.name}</h2>
                    <p className="text-brand-600 font-medium mb-3">{settings.founderInfo.title}</p>
                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4 italic">
                        {settings.founderInfo.bio}
                    </p>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                        <i className="fas fa-university text-gray-500 dark:text-gray-400"></i>
                        <span className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                            {settings.founderInfo.schoolInfo}
                        </span>
                    </div>
                </div>
            </div>
        )}

        {/* 3. Featured Courses (YouTube Style Grid) */}
        <div>
           <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                 <i className="fas fa-fire text-red-500"></i> Popular Courses
              </h2>
              <Link to="/courses" className="text-sm font-medium text-brand-600 hover:text-brand-500">See All</Link>
           </div>
           
           <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
             {featuredCourses.map(course => (
               <Link to={`/courses/${course.id}`} key={course.id} className="group block bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 dark:border-gray-700">
                  <div className="relative aspect-video overflow-hidden">
                    <img className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" src={course.thumbnail} alt={course.title} />
                    <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                       {course.duration}
                    </div>
                    {course.discountPrice && <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">SALE</div>}
                  </div>
                  <div className="p-4">
                    <div className="flex gap-3">
                        <div className="flex-shrink-0">
                            <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-300">
                                <i className="fas fa-chalkboard-teacher"></i>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-gray-900 dark:text-white line-clamp-2 leading-snug group-hover:text-brand-600 transition-colors">
                                {course.title}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{course.instructor} • {course.category}</p>
                            <div className="mt-2 flex items-center gap-2">
                                <span className="text-sm font-bold text-gray-900 dark:text-white">
                                    ৳{course.discountPrice || course.price}
                                </span>
                                {course.rating && (
                                    <span className="text-xs text-yellow-500 font-bold flex items-center">
                                        <i className="fas fa-star mr-1"></i> {course.rating}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                  </div>
               </Link>
             ))}
           </div>
        </div>

        {/* 4. Community Polls (Facebook Style Feed) */}
        {polls.length > 0 && (
            <div className="max-w-2xl mx-auto">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 text-center">Community Polls</h2>
                <div className="space-y-6">
                    {polls.map(poll => (
                        <div key={poll.id} className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold">
                                    {settings?.siteName.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-gray-900 dark:text-white">{settings?.siteName}</p>
                                    <p className="text-xs text-gray-500">Asked a question</p>
                                </div>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">{poll.question}</h3>
                            <div className="space-y-2">
                                {poll.options.map(opt => {
                                    const totalVotes = poll.options.reduce((acc, curr) => acc + curr.votes, 0);
                                    const percentage = totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);
                                    const hasVoted = votedPolls.includes(poll.id);

                                    return (
                                        <button 
                                            key={opt.id}
                                            onClick={() => handleVote(poll.id, opt.id)}
                                            disabled={hasVoted}
                                            className="relative w-full h-10 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 transition-all hover:brightness-95"
                                        >
                                            {/* Progress Bar */}
                                            {hasVoted && (
                                                <div 
                                                    className="absolute top-0 left-0 h-full bg-blue-100 dark:bg-blue-900/40 transition-all duration-1000"
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                            )}
                                            {/* Text Content */}
                                            <div className="absolute inset-0 flex justify-between items-center px-4 z-10">
                                                <span className={`text-sm font-medium ${hasVoted ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                                                    {opt.text}
                                                </span>
                                                {hasVoted && <span className="text-xs font-bold text-brand-600">{percentage}%</span>}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 flex justify-between text-xs text-gray-500">
                                <span>{poll.options.reduce((a, b) => a + b.votes, 0)} votes</span>
                                <span>Poll active</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* 5. Services Teaser (Modern Grid) */}
        <div className="bg-brand-900 rounded-3xl p-8 md:p-12 text-center text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            <div className="relative z-10">
                <h2 className="text-2xl md:text-3xl font-bold mb-4">Need Professional Services?</h2>
                <p className="text-brand-100 mb-8 max-w-2xl mx-auto">
                    Web Development, Thumbnail Design, and Freelancing Consultation - all in one place.
                </p>
                <Link to="/services" className="inline-block bg-white text-brand-900 font-bold py-3 px-8 rounded-full shadow-lg hover:bg-gray-100 transition-colors">
                    View Services
                </Link>
            </div>
        </div>

      </div>
    </div>
  );
};

export default Home;
