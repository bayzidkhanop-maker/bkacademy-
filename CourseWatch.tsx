
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { getCourseById, extractYoutubeId } from '../utils/storage';
import { Course } from '../types';
import { useAuth } from '../context/AuthContext';
import SEO from '../components/SEO';

interface Lesson {
  id: string;
  title: string;
  duration: string;
  isLocked: boolean;
  videoUrl?: string; 
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

const CourseWatch: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated, updateUser } = useAuth();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'resources' | 'instructor'>('overview');
  const [currentLessonId, setCurrentLessonId] = useState<string>('l1-1');
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  // Sidebar state: on mobile, false by default. on desktop, true by default.
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [modules, setModules] = useState<Module[]>([]);

  useEffect(() => {
    if (courseId) {
      const found = getCourseById(courseId);
      setCourse(found || null);
    }
  }, [courseId]);

  // Load progress
  useEffect(() => {
    if (user && courseId && user.progress && user.progress[courseId]) {
        setCompletedLessons(user.progress[courseId]);
    }
  }, [user, courseId]);

  // Construct Modules and compute Locks based on progress
  useEffect(() => {
    if (course) {
        // Flat list of all lesson IDs in order
        const lessonOrder = [
            'l1-1', 'l1-2', 'l1-3',
            'l2-1', 'l2-2', 'l2-3',
            'l3-1', 'l3-2'
        ];

        const isAdmin = user?.role === 'ADMIN';
        
        const computeLock = (lessonId: string, index: number) => {
            if (isAdmin) return false;
            if (index === 0) return false;
            const prevLessonId = lessonOrder[index - 1];
            return !completedLessons.includes(prevLessonId);
        };

        const rawModules = [
            {
                id: 'm1',
                title: 'Section 1: Introduction',
                lessons: [
                    { id: 'l1-1', title: 'Welcome to the Course', duration: '2:30', videoUrl: course.videoUrl },
                    { id: 'l1-2', title: 'Course Curriculum Overview', duration: '5:00' },
                    { id: 'l1-3', title: 'Setting up Environment', duration: '12:45' }
                ]
            },
            {
                id: 'm2',
                title: 'Section 2: Core Concepts',
                lessons: [
                    { id: 'l2-1', title: 'Understanding the Basics', duration: '15:20' },
                    { id: 'l2-2', title: 'Advanced Techniques', duration: '22:10' },
                    { id: 'l2-3', title: 'Best Practices', duration: '08:15' }
                ]
            },
            {
                id: 'm3',
                title: 'Section 3: Final Project',
                lessons: [
                    { id: 'l3-1', title: 'Project Brief', duration: '10:00' },
                    { id: 'l3-2', title: 'Submission Guide', duration: '04:00' }
                ]
            }
        ];

        let globalIndex = 0;
        const processedModules = rawModules.map(m => ({
            ...m,
            lessons: m.lessons.map(l => {
                const isLocked = computeLock(l.id, globalIndex);
                globalIndex++;
                return { ...l, isLocked };
            })
        }));

        setModules(processedModules);
    }
  }, [course, completedLessons, user]);

  if (!isAuthenticated || !user) return <Navigate to="/login" />;
  if (!course) return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">Loading Classroom...</div>;

  const isEnrolled = user.enrolledCourseIds.includes(course.id);
  const isAdmin = user.role === 'ADMIN';

  if (!isEnrolled && !isAdmin) return <Navigate to={`/courses/${courseId}`} />;

  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const progress = Math.round((completedLessons.length / totalLessons) * 100);

  const handleLessonChange = (lesson: Lesson) => {
    if (lesson.isLocked) return;
    setCurrentLessonId(lesson.id);
    setSidebarOpen(false); // Close sidebar on mobile on selection
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleComplete = (lessonId: string) => {
      let newCompleted = [];
      if (completedLessons.includes(lessonId)) {
          newCompleted = completedLessons.filter(id => id !== lessonId);
      } else {
          newCompleted = [...completedLessons, lessonId];
      }
      setCompletedLessons(newCompleted);
      
      if(courseId) {
          const updatedUser = { ...user, progress: { ...user.progress, [courseId]: newCompleted } };
          updateUser(updatedUser); 
      }
  };

  const currentVideoId = extractYoutubeId(course.videoUrl);
  // CLEAN AND SIMPLE URL Construction
  // strict-origin-when-cross-origin is the modern standard for iframes to prevent "embedder.identity.missing.referrer"
  const videoSrc = `https://www.youtube.com/embed/${currentVideoId}?rel=0`;

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100 overflow-hidden font-sans">
      <SEO title={course.title} />
      
      {/* 1. Top Navigation Bar */}
      <header className="h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-4 z-20 flex-shrink-0">
         <div className="flex items-center gap-4">
             <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-white transition-colors">
                 <i className="fas fa-arrow-left"></i>
             </button>
             <div className="h-8 w-px bg-gray-600 hidden sm:block"></div>
             <div className="flex-1 min-w-0">
                 <h1 className="text-sm sm:text-base font-bold text-white truncate">{course.title}</h1>
                 <div className="flex items-center gap-2 text-xs text-gray-400">
                     <div className="w-16 sm:w-24 bg-gray-700 rounded-full h-1.5">
                         <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
                     </div>
                     <span className="whitespace-nowrap">{progress}% Done</span>
                 </div>
             </div>
         </div>
         <div className="flex items-center gap-4">
             <button className="hidden sm:flex items-center gap-2 text-sm font-medium hover:text-brand-400 transition-colors">
                 <i className="fas fa-trophy"></i> <span className="hidden md:inline">Certificate</span>
             </button>
             <button 
                onClick={() => setSidebarOpen(!isSidebarOpen)} 
                className="p-2 text-gray-300 hover:bg-gray-700 rounded-lg lg:hidden"
             >
                <i className={`fas ${isSidebarOpen ? 'fa-times' : 'fa-bars'}`}></i>
             </button>
         </div>
      </header>

      {/* 2. Main Content Area */}
      <div className="flex flex-1 overflow-hidden relative">
          
          {/* Left: Video & Details */}
          <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800 w-full">
              {/* Video Player Container (Responsive 16:9) */}
              <div className="w-full bg-black shadow-lg">
                  <div className="aspect-video w-full max-w-6xl mx-auto">
                    {currentVideoId ? (
                        <iframe 
                            className="w-full h-full"
                            src={videoSrc}
                            title="Course Video"
                            frameBorder="0"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                            allowFullScreen
                        ></iframe>
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-500">
                            Video unavailable. Please check the URL.
                        </div>
                    )}
                  </div>
              </div>

              {/* Interaction Bar */}
              <div className="px-4 sm:px-6 py-4 bg-gray-800 border-b border-gray-700 flex flex-col sm:flex-row justify-between items-center gap-3">
                  <div className="flex gap-4 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
                      {['overview', 'resources', 'instructor'].map((tab) => (
                          <button 
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`pb-2 text-sm font-medium capitalize border-b-2 transition-colors whitespace-nowrap ${activeTab === tab ? 'border-brand-500 text-white' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
                          >
                              {tab}
                          </button>
                      ))}
                  </div>
                  <button 
                    onClick={() => toggleComplete(currentLessonId)}
                    className={`w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-all ${completedLessons.includes(currentLessonId) ? 'bg-green-600/20 text-green-400 border border-green-600/50' : 'bg-brand-600 text-white hover:bg-brand-700'}`}
                  >
                      {completedLessons.includes(currentLessonId) ? <><i className="fas fa-check"></i> Completed</> : 'Mark Complete'}
                  </button>
              </div>

              {/* Content Tabs */}
              <div className="p-4 sm:p-6 max-w-4xl">
                  {activeTab === 'overview' && (
                      <div className="space-y-6 animate-fade-in">
                          <h2 className="text-xl sm:text-2xl font-bold">About this lesson</h2>
                          <p className="text-gray-300 leading-relaxed whitespace-pre-line text-sm sm:text-base">{course.description}</p>
                      </div>
                  )}

                  {activeTab === 'resources' && (
                      <div className="space-y-4 animate-fade-in">
                          <h2 className="text-xl font-bold mb-4">Downloadable Resources</h2>
                          {course.secretCode && (
                            <div className="bg-yellow-900/20 border border-yellow-700/50 p-4 rounded-lg flex items-center justify-between">
                                <div>
                                    <h4 className="text-yellow-500 font-bold text-sm uppercase tracking-wider">Secret Code</h4>
                                    <code className="text-lg sm:text-xl text-white font-mono mt-1 block">{course.secretCode}</code>
                                </div>
                                <button onClick={() => navigator.clipboard.writeText(course.secretCode || '')} className="text-yellow-500 hover:text-yellow-400">
                                    <i className="fas fa-copy text-xl"></i>
                                </button>
                            </div>
                          )}
                          {course.resources && course.resources.length > 0 ? (
                              <div className="grid gap-3">
                                  {course.resources.map((res, idx) => (
                                      <a key={idx} href={res.url} target="_blank" rel="noreferrer" className="flex items-center p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-brand-500 transition-colors group">
                                          <div className="h-10 w-10 bg-brand-900/50 rounded flex items-center justify-center text-brand-400 group-hover:text-white transition-colors">
                                              <i className="fas fa-file-download text-lg"></i>
                                          </div>
                                          <div className="ml-4 flex-1">
                                              <h4 className="font-medium text-white group-hover:text-brand-400 transition-colors text-sm sm:text-base">{res.title}</h4>
                                          </div>
                                      </a>
                                  ))}
                              </div>
                          ) : (
                              <p className="text-gray-500 italic">No files attached.</p>
                          )}
                      </div>
                  )}
              </div>
          </main>

          {/* 3. Right Sidebar (Responsive) */}
          {/* Overlay for mobile when sidebar is open */}
          {isSidebarOpen && (
              <div 
                  className="fixed inset-0 bg-black/50 z-20 lg:hidden"
                  onClick={() => setSidebarOpen(false)}
              ></div>
          )}

          <aside className={`
              fixed lg:static inset-y-0 right-0 z-30
              w-72 sm:w-80 bg-gray-800 border-l border-gray-700 
              transform transition-transform duration-300 ease-in-out 
              ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'} 
              flex flex-col h-full
          `}>
              <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-gray-800 flex-shrink-0">
                  <h3 className="font-bold text-lg">Course Content</h3>
                  <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
                      <i className="fas fa-times"></i>
                  </button>
              </div>
              
              <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600">
                  {modules.map((module) => (
                      <div key={module.id} className="border-b border-gray-700/50">
                          <div className="px-4 py-3 bg-gray-800/50 font-semibold text-xs sm:text-sm text-gray-300 uppercase tracking-wide">
                              {module.title}
                          </div>
                          <div>
                              {module.lessons.map((lesson) => {
                                  const isActive = currentLessonId === lesson.id;
                                  const isCompleted = completedLessons.includes(lesson.id);
                                  
                                  return (
                                      <div 
                                        key={lesson.id}
                                        onClick={() => handleLessonChange(lesson)}
                                        className={`flex items-start gap-3 px-4 py-3 border-l-4 transition-colors ${
                                            lesson.isLocked 
                                                ? 'opacity-50 cursor-not-allowed border-transparent' 
                                                : isActive 
                                                    ? 'bg-gray-700 border-brand-500 cursor-pointer' 
                                                    : 'hover:bg-gray-700/50 border-transparent cursor-pointer'
                                        }`}
                                      >
                                          <div className="mt-0.5">
                                              {lesson.isLocked ? (
                                                  <i className="fas fa-lock text-gray-500 text-xs"></i>
                                              ) : isCompleted ? (
                                                  <i className="fas fa-check-square text-green-500 text-sm"></i>
                                              ) : (
                                                  <i className={`far fa-square ${isActive ? 'text-brand-400' : 'text-gray-500'} text-sm`}></i>
                                              )}
                                          </div>
                                          <div className="flex-1">
                                              <p className={`text-xs sm:text-sm ${isActive ? 'text-white font-medium' : 'text-gray-400'}`}>
                                                  {lesson.title}
                                              </p>
                                              <p className="text-[10px] text-gray-500 mt-0.5">{lesson.duration}</p>
                                          </div>
                                      </div>
                                  );
                              })}
                          </div>
                      </div>
                  ))}
              </div>
          </aside>
      </div>
    </div>
  );
};

export default CourseWatch;
