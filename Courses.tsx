import React, { useState, useEffect } from 'react';
import { getCourses } from '../utils/storage';
import { Course } from '../types';
import CourseCard from '../components/CourseCard';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const Courses: React.FC = () => {
  const allCourses = getCourses();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get('search') || '';
    setSearchQuery(query);

    if (query) {
      const lowerQuery = query.toLowerCase();
      const filtered = allCourses.filter(course => 
        course.title.toLowerCase().includes(lowerQuery) || 
        course.category.toLowerCase().includes(lowerQuery) ||
        course.instructor.toLowerCase().includes(lowerQuery)
      );
      setFilteredCourses(filtered);
    } else {
      setFilteredCourses(allCourses);
    }
  }, [location.search, allCourses.length]);

  const handleViewDetails = (course: Course) => {
    // Navigate to Page 2: Course Details
    navigate(`/courses/${course.id}`);
  };

  const isEnrolled = (courseId: string) => user?.enrolledCourseIds.includes(courseId);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl">Our Courses</h1>
          {searchQuery ? (
             <p className="mt-4 text-xl text-gray-500 dark:text-gray-400">
               Showing results for <span className="font-bold text-brand-600">"{searchQuery}"</span>
             </p>
          ) : (
             <p className="mt-4 text-xl text-gray-500 dark:text-gray-400">Browse our collection of professional courses.</p>
          )}
        </div>

        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map(course => (
              <CourseCard 
                key={course.id} 
                course={course} 
                onViewDetails={handleViewDetails}
                isEnrolled={isEnrolled(course.id)} 
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
             <i className="fas fa-search text-gray-300 text-6xl mb-4"></i>
             <h2 className="text-xl font-medium text-gray-600 dark:text-gray-400">No courses found matching "{searchQuery}"</h2>
             <button 
                onClick={() => { setSearchQuery(''); navigate('/courses'); }}
                className="mt-4 text-brand-600 hover:text-brand-500 font-medium"
             >
                Clear Search
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Courses;