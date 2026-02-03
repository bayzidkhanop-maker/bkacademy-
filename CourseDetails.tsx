import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourseById, isPaymentPending, getReviews, addReview } from '../utils/storage';
import { Course, Review } from '../types';
import { useAuth } from '../context/AuthContext';

const CourseDetails: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeTab, setActiveTab] = useState<'about' | 'reviews'>('about');
  
  // Review Form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (courseId) {
      const foundCourse = getCourseById(courseId);
      if (foundCourse) {
        setCourse(foundCourse);
        setReviews(getReviews(courseId));
      } else {
        navigate('/courses');
      }
    }
  }, [courseId, navigate]);

  if (!course) return <div className="p-10 text-center">Loading...</div>;

  const enrolled = user?.enrolledCourseIds.includes(course.id);
  const pending = user && isPaymentPending(user.id, course.id);

  const handleAction = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (enrolled) {
      navigate(`/courses/${course.id}/watch`);
    } else if (pending) {
      alert("Your payment is pending approval from Admin.");
    } else {
      navigate(`/courses/${course.id}/payment`);
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
      e.preventDefault();
      if(!user) return;
      
      addReview({
          courseId: course.id,
          userId: user.id,
          userName: user.name,
          rating,
          comment
      });
      
      setReviews(getReviews(course.id)); // Refresh
      setComment('');
      // Update course rating locally to reflect change immediately
      setCourse({ ...course, reviewCount: (course.reviewCount || 0) + 1 }); 
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <button onClick={() => navigate('/courses')} className="text-gray-500 hover:text-brand-600 mb-6 flex items-center">
            <i className="fas fa-arrow-left mr-2"></i> Back to Courses
        </button>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
          {/* Header Banner */}
          <div className="relative h-64 md:h-96">
            <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex items-end">
                <div className="p-8 w-full">
                    <div className="flex justify-between items-end">
                        <div>
                            <span className="bg-brand-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 inline-block">
                                {course.category}
                            </span>
                            <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">{course.title}</h1>
                            <div className="flex items-center text-white/90 gap-6 text-sm md:text-base">
                                <span><i className="fas fa-user-circle mr-2"></i>{course.instructor}</span>
                                <span><i className="fas fa-clock mr-2"></i>{course.duration}</span>
                                {course.rating && (
                                    <span className="flex items-center text-yellow-400 font-bold">
                                        <i className="fas fa-star mr-1"></i> {course.rating} ({course.reviewCount || reviews.length} reviews)
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          </div>

          <div className="p-8">
            <div className="flex flex-col lg:flex-row gap-12">
                <div className="flex-1">
                    {/* Tabs */}
                    <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6">
                        <button 
                            onClick={() => setActiveTab('about')}
                            className={`pb-4 px-4 font-bold text-sm ${activeTab === 'about' ? 'border-b-2 border-brand-600 text-brand-600' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
                        >
                            About Course
                        </button>
                        <button 
                            onClick={() => setActiveTab('reviews')}
                            className={`pb-4 px-4 font-bold text-sm ${activeTab === 'reviews' ? 'border-b-2 border-brand-600 text-brand-600' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
                        >
                            Reviews ({reviews.length})
                        </button>
                    </div>

                    {activeTab === 'about' && (
                        <div className="animate-fade-in">
                             <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Description</h3>
                             <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line mb-8">
                                {course.description}
                             </p>

                             <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">What you'll learn</h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
                                <div className="flex items-start"><i className="fas fa-check text-green-500 mt-1 mr-3"></i> <span>Build professional projects</span></div>
                                <div className="flex items-start"><i className="fas fa-check text-green-500 mt-1 mr-3"></i> <span>Master core concepts</span></div>
                                <div className="flex items-start"><i className="fas fa-check text-green-500 mt-1 mr-3"></i> <span>Get industry ready</span></div>
                                <div className="flex items-start"><i className="fas fa-check text-green-500 mt-1 mr-3"></i> <span>Certificate of completion</span></div>
                             </div>

                             {!enrolled && (
                                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 border-l-4 border-yellow-400 rounded-r">
                                    <h4 className="font-bold text-yellow-800 dark:text-yellow-200">
                                        <i className="fas fa-lock mr-2"></i> Content Locked
                                    </h4>
                                    <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                                        Enroll now to access high-quality video lessons and resources.
                                    </p>
                                </div>
                             )}
                        </div>
                    )}

                    {activeTab === 'reviews' && (
                        <div className="animate-fade-in">
                            {enrolled && (
                                <div className="bg-gray-50 dark:bg-gray-700/30 p-6 rounded-lg mb-8">
                                    <h4 className="font-bold mb-4 dark:text-white">Write a Review</h4>
                                    <form onSubmit={handleSubmitReview}>
                                        <div className="mb-4">
                                            <div className="flex gap-2 text-2xl mb-2">
                                                {[1,2,3,4,5].map(star => (
                                                    <button type="button" key={star} onClick={() => setRating(star)} className={`${star <= rating ? 'text-yellow-400' : 'text-gray-300'} focus:outline-none transition-colors`}>
                                                        <i className="fas fa-star"></i>
                                                    </button>
                                                ))}
                                            </div>
                                            <span className="text-xs text-gray-500">Tap stars to rate</span>
                                        </div>
                                        <textarea 
                                            className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
                                            rows={3} 
                                            placeholder="Share your experience..."
                                            value={comment}
                                            onChange={e => setComment(e.target.value)}
                                            required
                                        ></textarea>
                                        <button type="submit" className="mt-2 bg-brand-600 text-white px-4 py-2 rounded hover:bg-brand-700 text-sm font-bold">Submit Review</button>
                                    </form>
                                </div>
                            )}

                            <div className="space-y-6">
                                {reviews.length === 0 ? (
                                    <p className="text-gray-500 italic">No reviews yet. Be the first to review!</p>
                                ) : (
                                    reviews.map(review => (
                                        <div key={review.id} className="border-b border-gray-100 dark:border-gray-700 pb-6">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600">
                                                        {review.userName.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900 dark:text-white text-sm">{review.userName}</p>
                                                        <p className="text-xs text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                                <div className="text-yellow-400 text-sm">
                                                    {[...Array(5)].map((_, i) => (
                                                        <i key={i} className={`fas fa-star ${i < review.rating ? '' : 'text-gray-300'}`}></i>
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-gray-600 dark:text-gray-300 text-sm pl-13">{review.comment}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="w-full lg:w-80 flex-shrink-0">
                    <div className="bg-gray-50 dark:bg-gray-700/50 p-6 rounded-xl border border-gray-200 dark:border-gray-700 sticky top-24 shadow-sm">
                        <div className="mb-6 text-center">
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Course Price</p>
                            {course.discountPrice ? (
                                <div>
                                    <span className="text-4xl font-extrabold text-gray-900 dark:text-white">৳{course.discountPrice}</span>
                                    <span className="text-lg text-gray-400 line-through ml-2">৳{course.price}</span>
                                </div>
                            ) : (
                                <span className="text-4xl font-extrabold text-gray-900 dark:text-white">৳{course.price}</span>
                            )}
                        </div>

                        <button 
                            onClick={handleAction}
                            disabled={!!pending}
                            className={`w-full py-4 px-6 rounded-lg font-bold text-lg shadow-lg transition-all transform hover:-translate-y-1 ${
                                enrolled 
                                ? 'bg-green-600 hover:bg-green-700 text-white'
                                : pending
                                ? 'bg-yellow-500 text-white cursor-not-allowed' 
                                : 'bg-brand-600 hover:bg-brand-700 text-white'
                            }`}
                        >
                            {enrolled ? (
                                <><i className="fas fa-play-circle mr-2"></i> Start Watching</>
                            ) : pending ? (
                                <><i className="fas fa-clock mr-2"></i> Approval Pending</>
                            ) : (
                                <><i className="fas fa-credit-card mr-2"></i> Enroll Now</>
                            )}
                        </button>

                        <div className="mt-4 text-center">
                            {pending && (
                                <p className="text-xs text-yellow-600 dark:text-yellow-400 font-semibold bg-yellow-100 dark:bg-yellow-900/30 p-2 rounded">
                                    Your payment is under review.
                                </p>
                            )}
                        </div>

                        <div className="mt-6 space-y-3 text-sm text-gray-600 dark:text-gray-300 border-t border-gray-200 dark:border-gray-600 pt-6">
                            <div className="flex items-center"><i className="fas fa-check text-green-500 mr-3"></i> Full Lifetime Access</div>
                            <div className="flex items-center"><i className="fas fa-check text-green-500 mr-3"></i> Access on Mobile and TV</div>
                            <div className="flex items-center"><i className="fas fa-check text-green-500 mr-3"></i> Certificate of Completion</div>
                            <div className="flex items-center"><i className="fas fa-check text-green-500 mr-3"></i> Premium Support</div>
                        </div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;