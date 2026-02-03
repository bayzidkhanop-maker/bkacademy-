
import React from 'react';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
  onViewDetails: (course: Course) => void;
  isEnrolled?: boolean;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onViewDetails, isEnrolled }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col h-full border border-gray-100 dark:border-gray-700">
      <div className="relative h-48 overflow-hidden">
        <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-2 right-2 bg-brand-600 text-white text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wide">
          {course.category}
        </div>
        {course.discountPrice && !isEnrolled && (
          <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wide animate-pulse">
            SALE
          </div>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1">{course.title}</h3>
            {course.rating && (
                <div className="flex items-center text-xs font-bold text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 px-1.5 py-0.5 rounded">
                    <i className="fas fa-star mr-1"></i> {course.rating}
                </div>
            )}
        </div>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2 flex-1">{course.description}</p>
        
        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-4 gap-4">
          <span><i className="fas fa-user-circle mr-1"></i> {course.instructor}</span>
          <span><i className="fas fa-clock mr-1"></i> {course.duration}</span>
        </div>

        <div className="flex items-center justify-between mt-auto">
          <div>
            {isEnrolled ? (
              <span className="text-lg font-bold text-green-500">Enrolled</span>
            ) : (
              <div className="flex flex-col">
                 {course.discountPrice ? (
                   <>
                     <span className="text-gray-400 text-sm line-through">৳{course.price}</span>
                     <span className="text-2xl font-bold text-red-600 dark:text-red-400">৳{course.discountPrice}</span>
                   </>
                 ) : (
                    <span className="text-2xl font-bold text-brand-600 dark:text-brand-400">৳{course.price}</span>
                 )}
              </div>
            )}
          </div>
          <button 
            onClick={() => onViewDetails(course)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-colors"
          >
            {isEnrolled ? 'Continue' : 'Details'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
