import React, { useState } from 'react';
import { BlogPost } from '../../types';
import { savePost, deletePost } from '../../utils/storage';

interface AdminBlogProps {
  posts: BlogPost[];
  refreshData: () => void;
}

const AdminBlog: React.FC<AdminBlogProps> = ({ posts, refreshData }) => {
  const [isAddingPost, setIsAddingPost] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '', imageUrl: 'https://picsum.photos/400/250' });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800 * 1024) {
        alert("Image too large!");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => callback(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault();
    savePost({
      title: newPost.title,
      content: newPost.content,
      imageUrl: newPost.imageUrl,
    });
    setIsAddingPost(false);
    setNewPost({ title: '', content: '', imageUrl: 'https://picsum.photos/400/250' });
    refreshData();
  };

  const handleDeletePost = (id: string) => {
    deletePost(id);
    refreshData();
  };

  return (
    <div>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Blog & News</h2>
            <button onClick={() => setIsAddingPost(!isAddingPost)} className="bg-brand-600 text-white px-4 py-2 rounded-md hover:bg-brand-700">
            {isAddingPost ? 'Cancel' : 'Create Post'}
            </button>
        </div>
        
        {isAddingPost && (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-8">
            <form onSubmit={handleAddPost} className="space-y-4">
                <input className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600" placeholder="Post Title" value={newPost.title} onChange={e => setNewPost({...newPost, title: e.target.value})} required />
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Upload Image</label>
                    <div className="flex items-center gap-4">
                        {newPost.imageUrl && <img src={newPost.imageUrl} alt="Preview" className="h-16 w-16 object-cover rounded border border-gray-300" />}
                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => setNewPost({...newPost, imageUrl: url}))} className="text-sm text-gray-500" />
                    </div>
                </div>
                <textarea className="w-full p-2 border rounded h-32 dark:bg-gray-700 dark:text-white dark:border-gray-600" placeholder="Content" value={newPost.content} onChange={e => setNewPost({...newPost, content: e.target.value})} required />
                <button type="submit" className="bg-green-600 text-white py-2 px-6 rounded hover:bg-green-700">Publish Post</button>
            </form>
            </div>
        )}

        <div className="grid gap-4">
            {posts.map(post => (
            <div key={post.id} className="flex bg-white dark:bg-gray-800 p-4 rounded-lg shadow gap-4 items-center">
                <img src={post.imageUrl} alt="" className="w-20 h-20 object-cover rounded" />
                <div className="flex-1">
                    <h3 className="font-bold dark:text-white">{post.title}</h3>
                    <p className="text-xs text-gray-500">{new Date(post.createdAt).toLocaleDateString()}</p>
                </div>
                <button onClick={() => handleDeletePost(post.id)} className="text-red-500 hover:text-red-700"><i className="fas fa-trash"></i></button>
            </div>
            ))}
        </div>
    </div>
  );
};

export default AdminBlog;