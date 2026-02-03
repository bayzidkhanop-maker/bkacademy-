import React from 'react';
import { Service } from '../types';

const SERVICES: Service[] = [
  {
    id: 's1',
    title: 'Web Development',
    description: 'Custom websites built with React, Next.js, and modern technologies. SEO optimized and fully responsive.',
    icon: 'fa-laptop-code'
  },
  {
    id: 's2',
    title: 'YouTube Thumbnail Design',
    description: 'High-CTR thumbnails designed to make your videos stand out and get more clicks.',
    icon: 'fa-image'
  },
  {
    id: 's3',
    title: 'Smart Board Slide',
    description: 'Interactive and engaging slide decks for educational smart boards and corporate presentations.',
    icon: 'fa-chalkboard-teacher'
  },
  {
    id: 's4',
    title: 'Freelancing Consultation',
    description: 'One-on-one guidance on how to start your freelancing career on Upwork and Fiverr.',
    icon: 'fa-briefcase'
  }
];

const Services: React.FC = () => {
  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-base text-brand-600 font-semibold tracking-wide uppercase">Our Expertise</h2>
          <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
            Professional Services for Your Growth
          </p>
          <p className="mt-4 max-w-2xl text-xl text-gray-500 dark:text-gray-400 mx-auto">
            We deliver high-quality digital solutions tailored to your specific needs.
          </p>
        </div>

        <div className="mt-16">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {SERVICES.map((service) => (
              <div key={service.id} className="flow-root bg-white dark:bg-gray-800 rounded-lg px-6 pb-8 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
                <div className="-mt-6">
                  <div>
                    <span className="inline-flex items-center justify-center p-3 bg-brand-600 rounded-md shadow-lg">
                      <i className={`fas ${service.icon} text-white text-2xl`}></i>
                    </span>
                  </div>
                  <h3 className="mt-8 text-lg font-medium text-gray-900 dark:text-white tracking-tight">{service.title}</h3>
                  <p className="mt-5 text-base text-gray-500 dark:text-gray-400">
                    {service.description}
                  </p>
                  <div className="mt-6">
                     <button className="text-brand-600 hover:text-brand-500 font-medium">
                       Contact for Pricing &rarr;
                     </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 bg-brand-700 rounded-2xl shadow-xl overflow-hidden">
          <div className="px-6 py-12 sm:px-12 sm:py-16 lg:flex lg:items-center lg:justify-between">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Ready to start a project?
              </h2>
              <p className="mt-3 text-lg text-brand-200">
                Let's discuss how we can help you achieve your goals.
              </p>
            </div>
            <div className="mt-8 flex lg:mt-0 lg:flex-shrink-0">
              <div className="inline-flex rounded-md shadow">
                <a href="mailto:contact@bkacademy.com" className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-brand-600 bg-white hover:bg-brand-50">
                  Get in touch
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Services;