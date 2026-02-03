
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getCommunityPosts, createCommunityPost, likeCommunityPost, addCommentToPost, incrementPostView } from '../utils/storage';
import { CommunityPost } from '../types';
import CreatePostWidget from '../components/community/CreatePostWidget';
import PostCard from '../components/community/PostCard';
import SEO from '../components/SEO';
import { Link } from 'react-router-dom';

const Community: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [posts, setPosts] = useState<CommunityPost[]>([]);

  useEffect(() => {
    refreshPosts();
  }, []);

  // Simulate view increment for top posts on mount
  useEffect(() => {
      const allPosts = getCommunityPosts();
      // Randomly increment view for first 3 posts to simulate activity
      allPosts.slice(0, 3).forEach(p => incrementPostView(p.id));
  }, []);

  const refreshPosts = () => {
    setPosts(getCommunityPosts());
  };

  const handleCreatePost = (content: string, type: 'text' | 'image' | 'video', mediaUrl?: string) => {
    if (!user) return;
    createCommunityPost({
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar,
        userRole: user.role,
        content,
        type,
        mediaUrl
    });
    refreshPosts();
  };

  const handleLike = (postId: string) => {
    if (!isAuthenticated || !user) {
        alert("Please login to like posts.");
        return;
    }
    likeCommunityPost(postId, user.id);
    refreshPosts();
  };

  const handleComment = (postId: string, text: string) => {
    if (!isAuthenticated || !user) return;
    addCommentToPost(postId, {
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar,
        text
    });
    // Increment view as engagement
    incrementPostView(postId);
    refreshPosts();
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 py-8">
      <SEO title="Community Feed" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Left Sidebar (Profile Snippet) */}
            <div className="hidden lg:block lg:col-span-1">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 sticky top-24 border border-gray-100 dark:border-gray-700">
                    {isAuthenticated && user ? (
                        <div className="text-center">
                            <div className="h-20 w-20 mx-auto rounded-full bg-gray-200 overflow-hidden mb-4">
                                {user.avatar ? <img src={user.avatar} className="h-full w-full object-cover" /> : <div className="h-full w-full flex items-center justify-center text-2xl font-bold text-gray-500">{user.name.charAt(0)}</div>}
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white text-lg">{user.name}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{user.jobTitle || 'Student'}</p>
                            <Link to="/profile" className="block w-full py-2 bg-brand-50 text-brand-600 font-medium rounded-lg hover:bg-brand-100 transition-colors">
                                View Profile
                            </Link>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-gray-600 dark:text-gray-300 mb-4">Join our community to share your learning journey!</p>
                            <Link to="/login" className="block w-full py-2 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700">
                                Login / Register
                            </Link>
                        </div>
                    )}
                    
                    <div className="mt-6 border-t border-gray-100 dark:border-gray-700 pt-6">
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-3">Community Guidelines</h4>
                        <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-2">
                            <li><i className="fas fa-check-circle text-green-500 mr-1"></i> Be respectful to others</li>
                            <li><i className="fas fa-check-circle text-green-500 mr-1"></i> No spam or advertisements</li>
                            <li><i className="fas fa-check-circle text-green-500 mr-1"></i> Share helpful resources</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Main Feed */}
            <div className="lg:col-span-2">
                {isAuthenticated ? (
                    <CreatePostWidget onPostCreated={handleCreatePost} />
                ) : (
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-6 text-center text-blue-800 dark:text-blue-200">
                        Please <Link to="/login" className="font-bold underline">login</Link> to post updates.
                    </div>
                )}

                <div className="space-y-6">
                    {posts.length === 0 ? (
                        <div className="text-center py-10 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
                            <div className="text-6xl mb-4 text-gray-200">
                                <i className="fas fa-stream"></i>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400">No posts yet. Be the first to share something!</p>
                        </div>
                    ) : (
                        posts.map(post => (
                            <PostCard 
                                key={post.id} 
                                post={post} 
                                currentUser={user} 
                                onLike={handleLike}
                                onComment={handleComment}
                            />
                        ))
                    )}
                </div>
            </div>

            {/* Right Sidebar (Trending/Info) */}
            <div className="hidden lg:block lg:col-span-1">
                 <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 sticky top-24 border border-gray-100 dark:border-gray-700">
                     <h3 className="font-bold text-gray-900 dark:text-white mb-4">Trending Topics</h3>
                     <div className="flex flex-wrap gap-2">
                         {['#WebDev', '#ReactJS', '#Success', '#Freelancing', '#JavaScript', '#Design'].map(tag => (
                             <span key={tag} className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-full cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600">
                                 {tag}
                             </span>
                         ))}
                     </div>
                 </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default Community;
