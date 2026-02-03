import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourseById, getSettings, savePayment, isPaymentPending } from '../utils/storage';
import { Course, Payment } from '../types';
import { useAuth } from '../context/AuthContext';

const CoursePayment: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const settings = getSettings();
  const [course, setCourse] = useState<Course | null>(null);

  // Form State
  const [paymentMethod, setPaymentMethod] = useState<'Bkash' | 'Nagad' | 'Rocket'>('Bkash');
  const [transactionId, setTransactionId] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (courseId) {
      const found = getCourseById(courseId);
      if (found) {
        setCourse(found);
      } else {
        navigate('/courses');
      }
    }
    if (user) setEmail(user.email);
  }, [courseId, user, navigate]);

  if (!course || !user) return null;

  const validatePaymentInfo = (): string | null => {
      const bdPhoneRegex = /^01[3-9]\d{8}$/;
      if (!bdPhoneRegex.test(mobileNumber)) return "Invalid Mobile Number. Use valid BD format (e.g. 017XXXXXXXX)";
      
      const trxRegex = /^[A-Za-z0-9]{6,}$/;
      if (!trxRegex.test(transactionId)) return "Invalid Transaction ID (min 6 chars, alphanumeric).";
      
      return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if(isPaymentPending(user.id, course.id)) {
        alert("You already have a pending request.");
        navigate(`/courses/${course.id}`);
        return;
    }

    const validationMsg = validatePaymentInfo();
    if (validationMsg) {
        setError(validationMsg);
        return;
    }

    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate delay

    savePayment({
        userId: user.id,
        courseId: course.id,
        amount: course.discountPrice || course.price,
        method: paymentMethod,
        transactionId: transactionId.toUpperCase(),
        mobileNumber,
        email,
        status: 'pending'
    });
    
    setLoading(false);
    
    // Redirect to Dashboard or Course Details with success state
    alert("Payment Request Submitted! Please wait for Admin Approval.");
    navigate(`/dashboard`); 
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700">
        <div>
           <h2 className="text-center text-3xl font-extrabold text-gray-900 dark:text-white">Secure Checkout</h2>
           <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
             Enroll in <span className="font-bold text-brand-600">{course.title}</span>
           </p>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
             <div className="flex justify-between items-center mb-1">
                 <span className="text-sm text-blue-800 dark:text-blue-200">Total Amount:</span>
                 <span className="text-xl font-bold text-blue-900 dark:text-white">৳{course.discountPrice || course.price}</span>
             </div>
             <div className="text-xs text-blue-600 dark:text-blue-300 mt-2 p-2 bg-blue-100 dark:bg-blue-900/50 rounded">
                 <strong>Instruction:</strong> {settings.paymentInfo}
             </div>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
           {error && <div className="p-2 bg-red-100 text-red-700 text-sm rounded">{error}</div>}
           
           <div>
             <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Method</label>
             <div className="grid grid-cols-3 gap-3">
               {['Bkash', 'Nagad', 'Rocket'].map((method) => (
                 <div 
                   key={method}
                   onClick={() => setPaymentMethod(method as any)}
                   className={`cursor-pointer border rounded-md p-3 text-center transition-all ${paymentMethod === method ? 'border-brand-500 bg-brand-50 dark:bg-brand-900 ring-2 ring-brand-500' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'}`}
                 >
                   <span className="font-bold text-gray-800 dark:text-gray-200 text-sm">{method}</span>
                 </div>
               ))}
             </div>
           </div>

           <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Sender Mobile Number</label>
                <input 
                  type="tel" 
                  required 
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                  placeholder="017XXXXXXXX"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Transaction ID (TrxID)</label>
                <input 
                  type="text" 
                  required 
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                  placeholder="8N7A6D5..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirm Email</label>
                <input 
                  type="email" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white bg-gray-100"
                  readOnly
                />
              </div>
           </div>

           <div className="flex gap-4">
                <button type="button" onClick={() => navigate(`/courses/${course.id}`)} className="w-1/3 py-2 border border-gray-300 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50">
                    Cancel
                </button>
                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-2/3 py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50"
                >
                    {loading ? 'Verifying...' : 'Confirm Payment'}
                </button>
           </div>
        </form>
      </div>
    </div>
  );
};

export default CoursePayment;