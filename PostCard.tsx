
import React, { useState } from 'react';
import { CommunityPost, User } from '../../types';
import { extractYoutubeId } from '../../utils/storage';
import AsyncImage from '../AsyncImage';

interface PostCardProps {
  post: CommunityPost;
  currentUser: User | null;
  onLike: (postId: string) => void;
  onComment: (postId: string, text: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, currentUser, onLike, onComment }) => {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);

  const isLiked = currentUser ? post.likes.includes(currentUser.id) : false;
  const youtubeId = post.type === 'video' ? extractYoutubeId(post.mediaUrl) : null;

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onComment(post.id, commentText);
    setCommentText('');
    setShowComments(true);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6 transition-all hover:shadow-md">
      {/* Header */}
      <div className="p-4 flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
             {post.userAvatar ? (
                 <AsyncImage src={post.userAvatar} alt={post.userName} className="h-full w-full object-cover" />
             ) : (
                 <div className="h-full w-full flex items-center justify-center text-gray-500 dark:text-gray-300 font-bold">{post.userName.charAt(0)}</div>
             )}
        </div>
        <div>
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">
                {post.userName} 
                {post.userRole === 'ADMIN' && <span className="ml-1 text-xs bg-blue-100 text-blue-800 px-1 rounded">Admin</span>}
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(post.createdAt).toLocaleString()}</p>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pb-2">
          {post.content && <p className="text-gray-800 dark:text-gray-200 text-sm whitespace-pre-wrap mb-3">{post.content}</p>}
      </div>

      {/* Media */}
      {post.type === 'image' && post.mediaUrl && (
          <div className="w-full bg-gray-100 dark:bg-gray-900">
              <AsyncImage src={post.mediaUrl} alt="Post content" className="w-full max-h-96 object-contain" />
          </div>
      )}

      {post.type === 'video' && youtubeId && (
          <div className="w-full aspect-video bg-black">
              <iframe 
                src={`https://www.youtube.com/embed/${youtubeId}?rel=0`} 
                className="w-full h-full"
                title="YouTube video"
                frameBorder="0"
                referrerPolicy="strict-origin-when-cross-origin"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              ></iframe>
          </div>
      )}

      {/* Stats */}
      <div className="px-4 py-3 flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-1">
             <i className="fas fa-thumbs-up text-brand-500"></i> {post.likes.length}
          </div>
          <div className="flex gap-3">
              <span>{post.comments.length} comments</span>
              <span>{post.views} views</span>
          </div>
      </div>

      {/* Actions */}
      <div className="px-2 py-1 flex justify-between">
          <button 
            onClick={() => onLike(post.id)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors ${isLiked ? 'text-brand-600 dark:text-brand-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
          >
              <i className={`${isLiked ? 'fas' : 'far'} fa-thumbs-up`}></i> Like
          </button>
          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
              <i className="far fa-comment-alt"></i> Comment
          </button>
          <button className="flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <i className="fas fa-share"></i> Share
          </button>
      </div>

      {/* Comments Section */}
      {showComments && (
          <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-700">
              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                  {post.comments.map((comment, idx) => (
                      <div key={idx} className="flex gap-2">
                           <div className="h-8 w-8 rounded-full bg-gray-300 dark:bg-gray-600 flex-shrink-0 overflow-hidden">
                                {comment.userAvatar ? (
                                    <AsyncImage src={comment.userAvatar} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full w-full flex items-center justify-center text-xs font-bold">{comment.userName.charAt(0)}</div>
                                )}
                           </div>
                           <div className="bg-gray-200 dark:bg-gray-700 rounded-2xl px-3 py-2">
                               <p className="text-xs font-bold text-gray-900 dark:text-white">{comment.userName}</p>
                               <p className="text-sm text-gray-800 dark:text-gray-200">{comment.text}</p>
                           </div>
                      </div>
                  ))}
                  {post.comments.length === 0 && <p className="text-center text-gray-400 text-sm">No comments yet.</p>}
              </div>

              {currentUser && (
                  <form onSubmit={handleCommentSubmit} className="flex gap-2">
                      <div className="h-8 w-8 rounded-full bg-brand-100 dark:bg-gray-700 flex-shrink-0 flex items-center justify-center text-xs font-bold text-brand-600 dark:text-gray-300">
                          {currentUser.name.charAt(0)}
                      </div>
                      <div className="flex-1 relative">
                          <input 
                            type="text" 
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="Write a comment..." 
                            className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-full py-2 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 dark:text-white"
                          />
                          <button type="submit" disabled={!commentText.trim()} className="absolute right-2 top-1.5 text-brand-600 hover:text-brand-700 disabled:opacity-50">
                              <i className="fas fa-paper-plane"></i>
                          </button>
                      </div>
                  </form>
              )}
          </div>
      )}
    </div>
  );
};

export default PostCard;
