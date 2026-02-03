
import React, { useState, useEffect } from 'react';
import { SiteSettings } from '../../types';
import { saveSettings } from '../../utils/storage';
import { saveMediaToDB } from '../../utils/db';
import AsyncImage from '../AsyncImage';
import { useToast } from '../../context/ToastContext';

interface AdminSettingsProps {
  settings: SiteSettings;
}

const AdminSettings: React.FC<AdminSettingsProps> = ({ settings }) => {
  const [tempSettings, setTempSettings] = useState<SiteSettings>(settings);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    setTempSettings(settings);
  }, [settings]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'logoUrl' | 'founderAvatar') => {
    const file = e.target.files?.[0];
    if (file) {
      setUploading(true);
      toast.info("Uploading image...");
      try {
        const id = await saveMediaToDB(file);
        // Update local state immediately
        if (field === 'logoUrl') {
            setTempSettings(prev => ({...prev, logoUrl: id}));
        } else {
            setTempSettings(prev => ({
                ...prev, 
                founderInfo: { ...prev.founderInfo!, avatar: id }
            }));
        }
        toast.success("Image uploaded successfully!");
      } catch (err) {
          toast.error("Failed to save image. Storage might be full.");
      } finally {
          setUploading(false);
      }
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(tempSettings);
    
    // CRITICAL FIX: Instead of reloading the page (which causes crashes/404s),
    // we dispatch a custom event that other components (Navbar, Home) listen to.
    window.dispatchEvent(new Event('settingsUpdated'));
    
    toast.success('Settings Saved Successfully!');
  };

  return (
    <div className="max-w-4xl bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-6 dark:text-white">Website Configuration</h2>
        <form onSubmit={handleSaveSettings} className="space-y-8">
            
            {/* General Settings */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold border-b border-gray-200 dark:border-gray-700 pb-2 dark:text-white">General Info</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Website Name</label>
                        <input className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:text-white" value={tempSettings.siteName} onChange={e => setTempSettings({...tempSettings, siteName: e.target.value})} />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Website Logo</label>
                        <div className="flex items-center gap-4">
                            {tempSettings.logoUrl && (
                                <div className="p-2 bg-gray-100 rounded">
                                    <AsyncImage src={tempSettings.logoUrl} alt="Logo Preview" className="h-10 object-contain" />
                                </div>
                            )}
                            <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'logoUrl')} className="text-sm text-gray-500" disabled={uploading} />
                            {uploading && <span className="text-xs text-blue-500">Uploading...</span>}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Contact Email</label>
                        <input className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:text-white" value={tempSettings.contactEmail} onChange={e => setTempSettings({...tempSettings, contactEmail: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Contact Phone</label>
                        <input className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:text-white" value={tempSettings.contactPhone} onChange={e => setTempSettings({...tempSettings, contactPhone: e.target.value})} />
                    </div>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Address</label>
                    <input className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:text-white" value={tempSettings.address} onChange={e => setTempSettings({...tempSettings, address: e.target.value})} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Instructions</label>
                    <textarea className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:text-white h-24" value={tempSettings.paymentInfo} onChange={e => setTempSettings({...tempSettings, paymentInfo: e.target.value})} />
                </div>
            </div>

            {/* Founder Info Section */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold border-b border-gray-200 dark:border-gray-700 pb-2 dark:text-white">Founder Information</h3>
                
                <div className="flex flex-col md:flex-row gap-6">
                    <div className="md:w-1/3">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Founder Photo</label>
                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center">
                            {tempSettings.founderInfo?.avatar ? (
                                <AsyncImage src={tempSettings.founderInfo.avatar} alt="Founder" className="h-32 w-32 object-cover rounded-full mx-auto mb-2" />
                            ) : (
                                <div className="h-32 w-32 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-2 flex items-center justify-center text-gray-400">
                                    <i className="fas fa-user text-4xl"></i>
                                </div>
                            )}
                            <input 
                                type="file" 
                                accept="image/*" 
                                onChange={(e) => handleImageUpload(e, 'founderAvatar')} 
                                className="text-xs text-gray-500 w-full"
                                disabled={uploading} 
                            />
                        </div>
                    </div>

                    <div className="md:w-2/3 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Founder Name</label>
                            <input 
                                className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:text-white" 
                                value={tempSettings.founderInfo?.name} 
                                onChange={e => setTempSettings({
                                    ...tempSettings, 
                                    founderInfo: { ...tempSettings.founderInfo!, name: e.target.value }
                                })} 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Job Title</label>
                            <input 
                                className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:text-white" 
                                value={tempSettings.founderInfo?.title} 
                                onChange={e => setTempSettings({
                                    ...tempSettings, 
                                    founderInfo: { ...tempSettings.founderInfo!, title: e.target.value }
                                })} 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">School/Education Info</label>
                            <input 
                                className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:text-white" 
                                value={tempSettings.founderInfo?.schoolInfo} 
                                onChange={e => setTempSettings({
                                    ...tempSettings, 
                                    founderInfo: { ...tempSettings.founderInfo!, schoolInfo: e.target.value }
                                })} 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Short Bio / Quote</label>
                            <textarea 
                                className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:text-white" 
                                rows={3}
                                value={tempSettings.founderInfo?.bio} 
                                onChange={e => setTempSettings({
                                    ...tempSettings, 
                                    founderInfo: { ...tempSettings.founderInfo!, bio: e.target.value }
                                })} 
                            />
                        </div>
                    </div>
                </div>
            </div>

            <button type="submit" className="w-full bg-brand-600 text-white px-6 py-3 rounded hover:bg-brand-700 font-bold" disabled={uploading}>
                {uploading ? 'Uploading Images...' : 'Save All Settings'}
            </button>
        </form>
    </div>
  );
};

export default AdminSettings;
