
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSettings } from '../utils/storage';
import { SiteSettings } from '../types';

const Footer: React.FC = () => {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    setSettings(getSettings());
    
    // Listen for updates
    const handleSettingsUpdate = () => {
        setSettings(getSettings());
    };
    window.addEventListener('settingsUpdated', handleSettingsUpdate);

    return () => {
        window.removeEventListener('settingsUpdated', handleSettingsUpdate);
    };
  }, []);

  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{settings?.siteName || 'BK Academy'}</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Empowering the next generation of digital professionals with top-tier skills and knowledge.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link to="/courses" className="text-base text-gray-600 dark:text-gray-300 hover:text-brand-600">All Courses</Link></li>
              <li><Link to="/services" className="text-base text-gray-600 dark:text-gray-300 hover:text-brand-600">Services</Link></li>
              <li><Link to="/login" className="text-base text-gray-600 dark:text-gray-300 hover:text-brand-600">Login</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-center text-gray-600 dark:text-gray-300">
                <i className="fas fa-envelope w-6"></i> {settings?.contactEmail || 'support@bkacademy.com'}
              </li>
              <li className="flex items-center text-gray-600 dark:text-gray-300">
                <i className="fas fa-phone w-6"></i> {settings?.contactPhone || '+880 1234 567 890'}
              </li>
              <li className="flex items-center text-gray-600 dark:text-gray-300">
                <i className="fas fa-map-marker-alt w-6"></i> {settings?.address || 'Dhaka, Bangladesh'}
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-200 dark:border-gray-800 pt-8 text-center">
          <p className="text-sm text-gray-400">&copy; {new Date().getFullYear()} {settings?.siteName}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
