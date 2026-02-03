
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { extractYoutubeId } from '../../utils/storage';
import { saveMediaToDB } from '../../utils/db';

interface CreatePostWidgetProps {
  onPostCreated: (content: string, type: 'text' | 'image' | 'video', mediaUrl?: string) => void;
}

const CreatePostWidget: React.FC<CreatePostWidgetProps> = ({ onPostCreated }) => {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [mediaType, setMediaType] = useState<'text' | 'image' | 'video'>('text');
  const [mediaUrl, setMediaUrl] = useState('');
  const [previewUrl, setPreviewUrl] = useState(''); // For immediate preview before DB save confirmation
  const [isExpanded, setIsExpanded] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  if (!user) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !mediaUrl) return;

    // Validate YouTube URL if video
    let finalUrl = mediaUrl;
    if (mediaType === 'video' && mediaUrl) {
      const vidId = extractYoutubeId(mediaUrl);
      if (!vidId || vidId === mediaUrl) {
        alert("Please enter a valid YouTube URL");
        return;
      }
      finalUrl = mediaUrl;
    }

    onPostCreated(content, mediaType, finalUrl);
    
    // Reset
    setContent('');
    setMediaUrl('');
    setPreviewUrl('');
    setMediaType('text');
    setIsExpanded(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Basic validation
      if (!file.type.startsWith('image/')) {
        alert("Please upload an image file.");
        return;
      }

      setIsUploading(true);
      // Show local preview immediately
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
      setMediaType('image');
      setIsExpanded(true);

      try {
        // Save to Large DB
        const dbId = await saveMediaToDB(file);
        setMediaUrl(dbId); // Store the ID reference
      } catch (error) {
        alert("Failed to save image to database.");
        setMediaType('text');
        setPreviewUrl('');
      } finally {
        setIsUploading(false);
      }
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-6">
      <div className="flex gap-4">
        <div className="flex-shrink-0">
           {/* Use AsyncImage for User Avatar in Widget */}
           {user.avatar ? (
             <img src={user.avatar} alt={user.name} className="h-10 w-10 rounded-full object-cover" /> 
             /* Note: Context user avatar might be base64 legacy or new ID. 
                Ideally, we update Navbar/Context too, but for widget local preview standard img is okay if base64. 
                If user.avatar becomes an ID, this img tag will break. See Navbar update. */
           ) : (
             <div className="h-10 w-10 rounded-full bg-brand-100 dark:bg-gray-700 flex items-center justify-center text-brand-600 dark:text-gray-300 font-bold">
                {user.name.charAt(0)}
             </div>
           )}
        </div>
        <div className="flex-1">
           <form onSubmit={handleSubmit}>
              <textarea
                value={content}
                onFocus={() => setIsExpanded(true)}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`What's on your mind, ${user.name}?`}
                className="w-full bg-gray-50 dark:bg-gray-900 border-none rounded-lg p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 transition-all resize-none"
                rows={isExpanded ? 3 : 1}
              />
              
              {/* Media Preview */}
              {mediaType === 'image' && previewUrl && (
                  <div className="relative mt-2">
                      <img src={previewUrl} alt="Preview" className="h-32 rounded-lg object-cover" />
                      <button type="button" onClick={() => { setMediaUrl(''); setPreviewUrl(''); setMediaType('text'); }} className="absolute top-1 right-1 bg-gray-800/80 text-white rounded-full p-1 w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600">
                          <i className="fas fa-times"></i>
                      </button>
                      {isUploading && <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs rounded-lg">Uploading...</div>}
                  </div>
              )}
              
              {mediaType === 'video' && (
                  <div className="mt-2 flex items-center gap-2">
                      <i className="fab fa-youtube text-red-600 text-xl"></i>
                      <input 
                        type="text" 
                        value={mediaUrl} 
                        onChange={e => setMediaUrl(e.target.value)} 
                        placeholder="Paste YouTube Video Link here..."
                        className="flex-1 text-sm bg-transparent border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-brand-500 dark:text-white"
                        autoFocus
                      />
                      {mediaUrl && (
                          <button type="button" onClick={() => { setMediaUrl(''); setMediaType('text'); }} className="text-gray-500 hover:text-red-500">
                              <i className="fas fa-times"></i>
                          </button>
                      )}
                  </div>
              )}

              {isExpanded && (
                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                      <div className="flex gap-4">
                          <label className={`flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-brand-600 cursor-pointer transition-colors ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                              <i className="fas fa-image text-green-500"></i> Photo
                              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                          </label>
                          <button 
                            type="button" 
                            onClick={() => { setMediaType('video'); setMediaUrl(''); setPreviewUrl(''); }} 
                            className={`flex items-center gap-2 text-sm transition-colors ${mediaType === 'video' ? 'text-brand-600 font-bold' : 'text-gray-500 dark:text-gray-400 hover:text-brand-600'}`}
                          >
                              <i className="fab fa-youtube text-red-600"></i> Video
                          </button>
                      </div>
                      <button 
                        type="submit" 
                        disabled={(!content && !mediaUrl) || isUploading}
                        className="px-6 py-2 bg-brand-600 text-white text-sm font-bold rounded-full hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isUploading ? 'Saving...' : 'Post'}
                      </button>
                  </div>
              )}
           </form>
        </div>
      </div>
    </div>
  );
};

export default CreatePostWidget;
