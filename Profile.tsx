
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { User, CommunityPost } from '../types';
import { getCommunityPosts, likeCommunityPost, addCommentToPost } from '../utils/storage'; // Corrected import
import { saveMediaToDB } from '../utils/db'; // Corrected import source
import AsyncImage from '../components/AsyncImage';
import PostCard from '../components/community/PostCard'; 

const Profile: React.FC = () => {
  const { user, updateUser, changePassword } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'posts' | 'edit' | 'security'>('overview');
  
  // Edit Form State
  const [formData, setFormData] = useState<Partial<User>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Password Change State
  const [passData, setPassData] = useState({ old: '', new: '', confirm: '' });

  // Community Data
  const [myPosts, setMyPosts] = useState<CommunityPost[]>([]);
  const [stats, setStats] = useState({ views: 0, likes: 0, comments: 0 });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        bio: user.bio || '',
        location: user.location || '',
        jobTitle: user.jobTitle || ''
      });

      // Load User Posts
      const allPosts = getCommunityPosts();
      const userPosts = allPosts.filter(p => p.userId === user.id);
      setMyPosts(userPosts);

      // Calculate Stats
      const totalViews = userPosts.reduce((acc, curr) => acc + curr.views, 0);
      const totalLikes = userPosts.reduce((acc, curr) => acc + curr.likes.length, 0);
      const totalComments = userPosts.reduce((acc, curr) => acc + curr.comments.length, 0);
      setStats({ views: totalViews, likes: totalLikes, comments: totalComments });
    }
  }, [user, activeTab]); // Refresh when tab changes to ensure latest data

  if (!user) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      toast.info("Uploading profile picture...");
      try {
        const mediaId = await saveMediaToDB(file);
        const updatedUser = { ...user, avatar: mediaId, updatedAt: new Date().toISOString() };
        updateUser(updatedUser);
        toast.success("Profile picture updated successfully!");
      } catch (err) {
        toast.error("Failed to save profile picture.");
      }
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    updateUser({ 
        ...user, 
        name: formData.name!,
        phone: formData.phone,
        bio: formData.bio,
        location: formData.location,
        jobTitle: formData.jobTitle,
        updatedAt: new Date().toISOString()
    });
    
    setIsSaving(false);
    toast.success("Profile details updated successfully!");
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
      e.preventDefault();
      if (passData.new !== passData.confirm) return toast.error("New passwords don't match.");
      if (passData.new.length < 6) return toast.error("Password must be at least 6 characters.");

      try {
          const success = await changePassword(passData.old, passData.new);
          if (success) {
              toast.success("Password changed successfully!");
              setPassData({ old: '', new: '', confirm: '' });
          } else {
              toast.error("Incorrect current password.");
          }
      } catch (err) {
          toast.error("Failed to update password.");
      }
  };

  // Interactions for My Posts Tab
  const handleLike = (postId: string) => {
      likeCommunityPost(postId, user.id);
      // Refresh local state
      const allPosts = getCommunityPosts();
      setMyPosts(allPosts.filter(p => p.userId === user.id));
  };

  const handleComment = (postId: string, text: string) => {
      addCommentToPost(postId, { userId: user.id, userName: user.name, userAvatar: user.avatar, text });
      // Refresh local state
      const allPosts = getCommunityPosts();
      setMyPosts(allPosts.filter(p => p.userId === user.id));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Profile Header */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden mb-8 border border-gray-100 dark:border-gray-700">
           <div className="h-48 bg-gradient-to-r from-brand-600 to-purple-600 relative">
               <div className="absolute top-4 right-4 text-white/80 text-sm font-mono bg-black/20 px-3 py-1 rounded-full">
                   ID: {user.id}
               </div>
           </div>
           
           <div className="px-8 pb-8">
               <div className="relative flex flex-col sm:flex-row items-center sm:items-end -mt-16 sm:space-x-6">
                   <div className="relative group">
                       <div className="h-32 w-32 rounded-full ring-4 ring-white dark:ring-gray-800 overflow-hidden bg-white dark:bg-gray-700 shadow-lg">
                           {user.avatar ? (
                               <AsyncImage key={user.avatar} src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                           ) : (
                               <div className="h-full w-full flex items-center justify-center text-4xl font-bold text-gray-400">{user.name.charAt(0)}</div>
                           )}
                       </div>
                       <label className="absolute bottom-1 right-1 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 p-2 rounded-full shadow-md cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                           <i className="fas fa-camera text-sm"></i>
                           <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                       </label>
                   </div>
                   
                   <div className="mt-6 sm:mt-0 text-center sm:text-left flex-1">
                       <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{user.name}</h1>
                       <p className="text-sm font-medium text-brand-600 dark:text-brand-400 mb-1">{formData.jobTitle || user.role}</p>
                       <p className="text-sm text-gray-500 dark:text-gray-400"><i className="fas fa-map-marker-alt mr-1"></i> {formData.location || 'Location not set'}</p>
                   </div>

                   <div className="mt-6 sm:mt-0 flex gap-4 text-center">
                        <div className="px-3">
                            <span className="block font-bold text-xl text-gray-900 dark:text-white">{stats.views}</span>
                            <span className="text-xs text-gray-500 uppercase tracking-wide">Views</span>
                        </div>
                        <div className="px-3 border-l border-gray-200 dark:border-gray-700">
                            <span className="block font-bold text-xl text-gray-900 dark:text-white">{myPosts.length}</span>
                            <span className="text-xs text-gray-500 uppercase tracking-wide">Posts</span>
                        </div>
                   </div>
               </div>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-1">
                <nav className="space-y-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
                    {[
                        { id: 'overview', icon: 'fa-user-circle', label: 'Overview' },
                        { id: 'posts', icon: 'fa-stream', label: 'My Posts' }, // NEW TAB
                        { id: 'edit', icon: 'fa-edit', label: 'Edit Profile' },
                        { id: 'security', icon: 'fa-shield-alt', label: 'Security' },
                    ].map(tab => (
                        <button 
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)} 
                            className={`w-full text-left px-4 py-3 rounded-lg flex items-center transition-colors ${activeTab === tab.id ? 'bg-brand-50 text-brand-700 dark:bg-gray-700 dark:text-white font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                        >
                            <i className={`fas ${tab.icon} w-6 text-lg`}></i> {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Content Area */}
            <div className="lg:col-span-3">
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Bio Card */}
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">About Me</h3>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                                {user.bio || "No bio added yet. Go to 'Edit Profile' to introduce yourself!"}
                            </p>
                        </div>

                        {/* Analytics Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
                                <div className="flex items-center">
                                    <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400"><i className="fas fa-eye text-xl"></i></div>
                                    <div className="ml-4">
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Total Views</p>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.views}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
                                <div className="flex items-center">
                                    <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400"><i className="fas fa-heart text-xl"></i></div>
                                    <div className="ml-4">
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Total Likes</p>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.likes}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
                                <div className="flex items-center">
                                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400"><i className="fas fa-comments text-xl"></i></div>
                                    <div className="ml-4">
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Comments</p>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.comments}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contact Info */}
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
                             <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Contact Information</h3>
                             <div className="space-y-4">
                                 <div className="flex items-center text-gray-600 dark:text-gray-300">
                                     <i className="fas fa-envelope w-8 text-gray-400"></i>
                                     <span>{user.email}</span>
                                 </div>
                                 <div className="flex items-center text-gray-600 dark:text-gray-300">
                                     <i className="fas fa-phone w-8 text-gray-400"></i>
                                     <span>{user.phone || 'Not added'}</span>
                                 </div>
                             </div>
                        </div>
                    </div>
                )}

                {/* NEW POSTS TAB */}
                {activeTab === 'posts' && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">My Community Posts</h3>
                            <span className="bg-brand-100 text-brand-800 text-xs font-bold px-2 py-1 rounded-full">{myPosts.length} Uploads</span>
                        </div>
                        
                        {myPosts.length === 0 ? (
                            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                                <i className="fas fa-camera text-gray-400 text-4xl mb-3"></i>
                                <p className="text-gray-500">You haven't posted anything yet.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {myPosts.map(post => (
                                    <PostCard 
                                        key={post.id}
                                        post={post}
                                        currentUser={user}
                                        onLike={handleLike}
                                        onComment={handleComment}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'edit' && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 border border-gray-100 dark:border-gray-700">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Edit Profile Details</h3>
                        <form onSubmit={handleSaveProfile} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                                    <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Job Title</label>
                                    <input type="text" value={formData.jobTitle} onChange={e => setFormData({...formData, jobTitle: e.target.value})} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                                    <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                                    <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
                                <textarea rows={4} value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"></textarea>
                            </div>

                            <div className="flex justify-end pt-4">
                                <button type="submit" disabled={isSaving} className="px-6 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 font-medium disabled:opacity-50">{isSaving ? 'Saving...' : 'Save Changes'}</button>
                            </div>
                        </form>
                    </div>
                )}

                {activeTab === 'security' && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 border border-gray-100 dark:border-gray-700">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Security Settings</h3>
                        <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-lg">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Password</label>
                                <input type="password" required value={passData.old} onChange={e => setPassData({...passData, old: e.target.value})} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">New Password</label>
                                <input type="password" required value={passData.new} onChange={e => setPassData({...passData, new: e.target.value})} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confirm New Password</label>
                                <input type="password" required value={passData.confirm} onChange={e => setPassData({...passData, confirm: e.target.value})} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" />
                            </div>
                            <button type="submit" className="px-6 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 font-medium transition-colors">Update Password</button>
                        </form>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
