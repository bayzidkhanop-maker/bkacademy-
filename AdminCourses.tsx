
import React, { useState } from 'react';
import { Course } from '../../types';
import { saveCourse, updateCourse, deleteCourse, extractYoutubeId } from '../../utils/storage';

interface AdminCoursesProps {
  courses: Course[];
  refreshData: () => void;
}

const AdminCourses: React.FC<AdminCoursesProps> = ({ courses, refreshData }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const initialFormState = {
    title: '', 
    description: '', 
    price: 0, 
    discountPrice: undefined as number | undefined,
    category: 'Development', 
    instructor: '', 
    duration: '', 
    videoUrl: '', 
    thumbnail: 'https://picsum.photos/400/250', 
    secretCode: ''
  };

  const [formData, setFormData] = useState<Partial<Course>>(initialFormState);
  const [resourceInput, setResourceInput] = useState(''); 
  const [discountInput, setDiscountInput] = useState<string>('');
  const [filter, setFilter] = useState('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800 * 1024) {
        alert("Image too large! Please upload smaller than 800KB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => callback(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setFormData(initialFormState);
    setResourceInput('');
    setDiscountInput('');
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEditClick = (course: Course) => {
    setEditingId(course.id);
    setFormData({
      ...course,
      discountPrice: course.discountPrice
    });
    setResourceInput(course.resources?.map(r => r.url).join(', ') || '');
    setDiscountInput(course.discountPrice ? String(course.discountPrice) : '');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;

    const resources = resourceInput.split(',').map(r => ({ title: 'Link', url: r.trim() })).filter(r => r.url);
    const discPrice = discountInput ? Number(discountInput) : undefined;

    const courseData: Course = {
      id: editingId || Math.random().toString(36).substr(2, 9),
      title: formData.title || '',
      description: formData.description || '',
      price: Number(formData.price) || 0,
      discountPrice: discPrice,
      instructor: formData.instructor || '',
      category: formData.category || '',
      duration: formData.duration || '',
      thumbnail: formData.thumbnail || '',
      videoUrl: formData.videoUrl || 'dQw4w9WgXcQ',
      secretCode: formData.secretCode || '',
      resources: resources,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };

    if (editingId) {
      updateCourse(courseData);
      alert('Course updated successfully!');
    } else {
      saveCourse(courseData);
      alert('New course added successfully!');
    }

    resetForm();
    refreshData();
  };

  const handleDeleteCourse = (id: string) => {
    if (window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      deleteCourse(id);
      refreshData();
    }
  };

  const filteredCourses = courses.filter(c => c.title.toLowerCase().includes(filter.toLowerCase()));
  
  // Preview extracted ID
  const previewVideoId = extractYoutubeId(formData.videoUrl);

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Manage Courses</h2>
        <div className="flex gap-2 w-full md:w-auto">
            <input 
                placeholder="Search courses..." 
                className="px-3 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                value={filter}
                onChange={e => setFilter(e.target.value)}
            />
            <button 
                onClick={() => {
                    if(isFormOpen && editingId) { resetForm(); } // if canceling edit
                    else { setIsFormOpen(!isFormOpen); } // toggle add
                }} 
                className={`${isFormOpen ? 'bg-gray-500' : 'bg-brand-600'} text-white px-4 py-2 rounded-md hover:opacity-90 whitespace-nowrap transition-colors`}
            >
                {isFormOpen ? 'Cancel' : 'Add New Course'}
            </button>
        </div>
      </div>

      {isFormOpen && (
        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg mb-8 border border-brand-100 dark:border-gray-700 animate-fade-in">
          <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white border-l-4 border-brand-500 pl-3">
                  {editingId ? 'Edit Course Details' : 'Add New Course'}
              </h3>
              {editingId && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Editing Mode</span>}
          </div>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Course Title</label>
                  <input className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:ring-2 focus:ring-brand-500" placeholder="e.g. Master React JS" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Instructor Name</label>
                  <input className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600" placeholder="e.g. John Doe" value={formData.instructor} onChange={e => setFormData({...formData, instructor: e.target.value})} />
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Duration</label>
                  <input className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600" placeholder="e.g. 6 Months" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} />
              </div>

              <div className="flex gap-4">
                  <div className="w-1/2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Regular Price</label>
                    <input className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600" type="number" placeholder="5000" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
                  </div>
                  <div className="w-1/2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Discount Price (Optional)</label>
                    <input className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600" type="number" placeholder="4500" value={discountInput} onChange={e => setDiscountInput(e.target.value)} />
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                  <input className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600" placeholder="e.g. Development" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">YouTube Video URL/ID</label>
                  <input 
                    className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600" 
                    placeholder="Paste Full YouTube Link here..." 
                    value={formData.videoUrl} 
                    onChange={e => setFormData({...formData, videoUrl: e.target.value})} 
                  />
                  {/* Video Preview Block */}
                  {previewVideoId && (
                      <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-900 rounded border dark:border-gray-700">
                          <p className="text-xs text-green-600 dark:text-green-400 mb-2"><i className="fas fa-check-circle"></i> Valid Video Detected (ID: {previewVideoId})</p>
                          <div className="aspect-video w-48 rounded overflow-hidden bg-black">
                             <iframe 
                                src={`https://www.youtube.com/embed/${previewVideoId}?rel=0&modestbranding=1`} 
                                className="w-full h-full" 
                                frameBorder="0"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                             ></iframe>
                          </div>
                      </div>
                  )}
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Secret Access Code</label>
                  <input className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600 bg-yellow-50 dark:bg-yellow-900/20" placeholder="For live class access" value={formData.secretCode} onChange={e => setFormData({...formData, secretCode: e.target.value})} />
              </div>
              
              <div className="md:col-span-2 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-dashed border-gray-300 dark:border-gray-600">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Course Thumbnail</label>
                  <div className="flex items-center gap-6">
                      {formData.thumbnail && (
                          <div className="relative">
                              <img src={formData.thumbnail} alt="Preview" className="h-20 w-32 object-cover rounded shadow-sm border" />
                          </div>
                      )}
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => setFormData({...formData, thumbnail: url}))} className="text-sm text-gray-500" />
                  </div>
              </div>

              <div className="md:col-span-2">
                   <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Resource Links</label>
                   <input className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600" placeholder="Paste URLs comma separated (e.g. drive.google.com/..., github.com/...)" value={resourceInput} onChange={e => setResourceInput(e.target.value)} />
              </div>

              <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                  <textarea className="w-full p-2 border rounded h-32 dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:ring-2 focus:ring-brand-500" placeholder="Detailed course description..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>

              <div className="md:col-span-2 flex gap-4">
                  <button type="submit" className="flex-1 bg-brand-600 text-white py-3 rounded-lg hover:bg-brand-700 font-bold shadow-md transition-transform transform hover:-translate-y-0.5">
                      {editingId ? 'Update Course' : 'Create Course'}
                  </button>
                  <button type="button" onClick={resetForm} className="px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                      Cancel
                  </button>
              </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map(course => (
          <div key={course.id} className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow border border-gray-200 dark:border-gray-700 flex flex-col group hover:shadow-lg transition-shadow">
            <div className="relative h-40 overflow-hidden rounded-lg mb-4">
                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                    {course.category}
                </div>
            </div>
            
            <h3 className="font-bold text-lg dark:text-white mb-1 line-clamp-1">{course.title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3"><i className="fas fa-chalkboard-teacher mr-1"></i> {course.instructor}</p>
            
            <div className="flex justify-between items-center mb-4">
                <div className="text-sm">
                    {course.discountPrice ? (
                        <div>
                             <span className="text-gray-400 line-through text-xs">৳{course.price}</span>
                             <span className="text-brand-600 font-bold ml-1">৳{course.discountPrice}</span>
                        </div>
                    ) : (
                        <span className="font-bold text-gray-700 dark:text-gray-300">৳{course.price}</span>
                    )}
                </div>
                {course.secretCode && <div className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded font-mono">Code: {course.secretCode}</div>}
            </div>
            
            <div className="mt-auto flex gap-3 border-t border-gray-100 dark:border-gray-700 pt-4">
                <button 
                    onClick={() => handleEditClick(course)}
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 py-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors text-sm font-medium"
                >
                    <i className="fas fa-edit"></i> Edit
                </button>
                <button 
                    onClick={() => handleDeleteCourse(course.id)}
                    className="flex-none bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
                >
                    <i className="fas fa-trash"></i>
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminCourses;
