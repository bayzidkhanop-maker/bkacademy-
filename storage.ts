
import { User, Course, Payment, UserRole, SiteSettings, BlogPost, Message, Poll, SupportTicket, Notification, ActivityLog, Review, Coupon, CommunityPost, PostComment } from '../types';

const USERS_KEY = 'bk_users';
const COURSES_KEY = 'bk_courses';
const PAYMENTS_KEY = 'bk_payments';
const SETTINGS_KEY = 'bk_settings';
const POSTS_KEY = 'bk_posts';
const MESSAGES_KEY = 'bk_messages';
const POLLS_KEY = 'bk_polls';
const SUPPORT_KEY = 'bk_support';
const NOTIFICATIONS_KEY = 'bk_notifications';
const LOGS_KEY = 'bk_logs';
const REVIEWS_KEY = 'bk_reviews';
const COUPONS_KEY = 'bk_coupons';
const REMEMBER_EMAIL_KEY = 'bk_remember_email';
const COMMUNITY_KEY = 'bk_community_posts';
const CREDS_KEY = 'bk_user_creds';

// Helper to create BaseEntity fields
const createEntity = <T>(data: T): T & { id: string, createdAt: string, updatedAt: string, isDeleted: boolean } => ({
  ...data,
  id: Math.random().toString(36).substr(2, 9),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  isDeleted: false
});

// Initial Data
const INITIAL_COURSES: Course[] = [
  {
    id: 'c1',
    title: 'Full Stack Web Development',
    description: 'Master React, Node.js, and Modern Web Technologies from scratch.',
    price: 5000,
    discountPrice: 4500,
    instructor: 'John Doe',
    thumbnail: 'https://picsum.photos/400/250?random=1',
    category: 'Development',
    duration: '6 Months',
    videoUrl: 'https://youtu.be/4kg8fx8fHBg', // Clean URL
    secretCode: 'REACT2024',
    resources: [{ title: 'Course Outline', url: '#' }],
    rating: 4.8,
    reviewCount: 12,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  }
];

const INITIAL_SETTINGS: SiteSettings = {
  siteName: 'BK Academy',
  logoUrl: '',
  contactEmail: 'fffgamer066@gmail.com',
  contactPhone: '+880 1234 567 890',
  address: 'Dhaka, Bangladesh',
  paymentInfo: 'Send Money to Bkash: 01XXX-XXXXXX (Personal)',
  maintenanceMode: false,
  founderInfo: {
    name: 'Bayzid Hossain',
    title: 'Founder & CEO',
    bio: '"Education is the most powerful weapon which you can use to change the world."',
    schoolInfo: 'Student at Muksudpur Shamsuddin Sikder High School, Dohar, Dhaka',
    avatar: ''
  }
};

// --- ROBUST URL PARSING (PHP/JS Standard Style) ---
export const extractYoutubeId = (url: string | undefined): string => {
  if (!url) return '';
  
  try {
      // Create a URL object (Standard Browser API)
      const urlObj = new URL(url);

      // 1. Handle Short URLs (youtu.be/ID)
      if (urlObj.hostname === 'youtu.be' || urlObj.hostname === 'www.youtu.be') {
          return urlObj.pathname.slice(1); // Removes the leading slash
      }

      // 2. Handle Standard URLs (youtube.com)
      if (urlObj.hostname.includes('youtube.com')) {
          // Check for 'v' parameter (watch?v=ID)
          if (urlObj.searchParams.has('v')) {
              return urlObj.searchParams.get('v') || '';
          }
          // Check for Embeds (/embed/ID)
          if (urlObj.pathname.startsWith('/embed/')) {
              return urlObj.pathname.split('/')[2];
          }
           // Check for Shorts (/shorts/ID)
          if (urlObj.pathname.startsWith('/shorts/')) {
              return urlObj.pathname.split('/')[2];
          }
      }
      
      return '';
  } catch (error) {
      // Fallback: If string is just the ID (11 chars) or invalid URL format
      if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
        return url;
      }
      return '';
  }
};

export const initializeStorage = () => {
  if (!localStorage.getItem(COURSES_KEY)) localStorage.setItem(COURSES_KEY, JSON.stringify(INITIAL_COURSES));
  
  if (!localStorage.getItem(USERS_KEY)) {
    const admin: User = {
      id: 'admin_main',
      name: 'Super Admin',
      email: 'fffgamer066@gmail.com',
      role: UserRole.ADMIN,
      enrolledCourseIds: [],
      progress: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };
    localStorage.setItem(USERS_KEY, JSON.stringify([admin]));
    const creds = { 'fffgamer066@gmail.com': 'Bayzid12' };
    localStorage.setItem(CREDS_KEY, JSON.stringify(creds));
  }

  const tables = [PAYMENTS_KEY, SETTINGS_KEY, POSTS_KEY, POLLS_KEY, SUPPORT_KEY, NOTIFICATIONS_KEY, LOGS_KEY, REVIEWS_KEY, COUPONS_KEY, COMMUNITY_KEY];
  tables.forEach(key => {
      if (!localStorage.getItem(key)) {
          if (key === SETTINGS_KEY) localStorage.setItem(key, JSON.stringify(INITIAL_SETTINGS));
          else localStorage.setItem(key, JSON.stringify([]));
      }
  });
};

// --- Logs & Notifications ---
export const logActivity = (actorName: string, action: string, target: string, type: 'info' | 'warning' | 'danger' = 'info') => {
    const logs: ActivityLog[] = JSON.parse(localStorage.getItem(LOGS_KEY) || '[]');
    const newLog = createEntity({ actorName, action, target, type });
    logs.unshift(newLog);
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
};

export const createNotification = (userId: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const notifs: Notification[] = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
    const newNotif = createEntity({ userId, message, type, isRead: false });
    notifs.unshift(newNotif);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifs));
};

export const getNotifications = (userId: string): Notification[] => {
    const notifs: Notification[] = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
    return notifs.filter(n => n.userId === userId && !n.isDeleted);
};

export const markNotificationRead = (id: string) => {
    const notifs: Notification[] = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
    const index = notifs.findIndex(n => n.id === id);
    if (index !== -1) {
        notifs[index].isRead = true;
        notifs[index].updatedAt = new Date().toISOString();
        localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifs));
    }
};

export const getLogs = (): ActivityLog[] => {
    return JSON.parse(localStorage.getItem(LOGS_KEY) || '[]');
};

// --- Settings ---
export const getSettings = (): SiteSettings => {
  const data = localStorage.getItem(SETTINGS_KEY);
  if (!data) return INITIAL_SETTINGS;
  const settings = JSON.parse(data);
  // Merge with initial in case of new fields
  if(!settings.founderInfo) settings.founderInfo = INITIAL_SETTINGS.founderInfo;
  return settings;
};
export const saveSettings = (settings: SiteSettings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  logActivity('Admin', 'Updated Settings', 'Site Configuration');
};

// --- Courses (Supports Soft Delete) ---
export const getCourses = (): Course[] => {
  const data = localStorage.getItem(COURSES_KEY);
  const courses: Course[] = data ? JSON.parse(data) : [];
  return courses.filter(c => !c.isDeleted);
};

export const saveCourse = (courseData: Omit<Course, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>) => {
  const courses = getCourses(); // Gets non-deleted, but we need raw array to append
  const rawData = localStorage.getItem(COURSES_KEY);
  const allCourses: Course[] = rawData ? JSON.parse(rawData) : [];
  
  const newCourse = createEntity(courseData);
  allCourses.push(newCourse);
  
  localStorage.setItem(COURSES_KEY, JSON.stringify(allCourses));
  logActivity('Admin', 'Created Course', newCourse.title);
};

export const updateCourse = (updatedCourse: Course) => {
  const rawData = localStorage.getItem(COURSES_KEY);
  const allCourses: Course[] = rawData ? JSON.parse(rawData) : [];
  const index = allCourses.findIndex(c => c.id === updatedCourse.id);
  
  if (index !== -1) {
    allCourses[index] = { ...updatedCourse, updatedAt: new Date().toISOString() };
    localStorage.setItem(COURSES_KEY, JSON.stringify(allCourses));
    logActivity('Admin', 'Updated Course', updatedCourse.title);
  }
};

export const deleteCourse = (id: string) => {
  const rawData = localStorage.getItem(COURSES_KEY);
  const allCourses: Course[] = rawData ? JSON.parse(rawData) : [];
  const index = allCourses.findIndex(c => c.id === id);
  
  if (index !== -1) {
    // Soft Delete
    allCourses[index].isDeleted = true;
    allCourses[index].updatedAt = new Date().toISOString();
    localStorage.setItem(COURSES_KEY, JSON.stringify(allCourses));
    logActivity('Admin', 'Deleted Course', allCourses[index].title, 'danger');
  }
};

export const getCourseById = (id: string): Course | undefined => {
  return getCourses().find(c => c.id === id);
};

// --- Users ---
export const getUsers = (): User[] => {
  const data = localStorage.getItem(USERS_KEY);
  const users: User[] = data ? JSON.parse(data) : [];
  return users.filter(u => !u.isDeleted);
};

export const saveUser = (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'> & { id?: string }) => {
  const rawData = localStorage.getItem(USERS_KEY);
  const allUsers: User[] = rawData ? JSON.parse(rawData) : [];
  
  // If ID exists, it's likely a registration with a pre-gen ID or update
  const index = allUsers.findIndex(u => u.id === userData.id);
  
  if (index >= 0) {
    allUsers[index] = { ...userData as User, updatedAt: new Date().toISOString() };
  } else {
    // New User
    const newUser = createEntity(userData);
    allUsers.push(newUser);
    if(!userData.progress) logActivity('System', 'New User Registered', userData.email);
  }
  
  localStorage.setItem(USERS_KEY, JSON.stringify(allUsers));
};

export const deleteUser = (id: string) => {
    const rawData = localStorage.getItem(USERS_KEY);
    const allUsers: User[] = rawData ? JSON.parse(rawData) : [];
    const index = allUsers.findIndex(u => u.id === id);
    if (index !== -1) {
        allUsers[index].isDeleted = true;
        allUsers[index].updatedAt = new Date().toISOString();
        localStorage.setItem(USERS_KEY, JSON.stringify(allUsers));
        logActivity('Admin', 'Deleted User', allUsers[index].email, 'danger');
    }
}

export const updateUserPassword = (email: string, oldPassword: string, newPassword: string): boolean => {
    const storedCreds = localStorage.getItem(CREDS_KEY);
    const creds = storedCreds ? JSON.parse(storedCreds) : {};
    
    if (creds[email] && creds[email] === oldPassword) {
        creds[email] = newPassword;
        localStorage.setItem(CREDS_KEY, JSON.stringify(creds));
        logActivity('User', 'Changed Password', email);
        return true;
    }
    return false;
};

export const updateAdminCredentials = (oldEmail: string, newEmail: string, newPassword?: string) => {
  const allUsers = getUsers(); // Logic is slightly different for auth, but we need to find the user
  const adminIdx = allUsers.findIndex(u => u.email === oldEmail && u.role === UserRole.ADMIN);
  if (adminIdx === -1) return false;

  allUsers[adminIdx].email = newEmail;
  allUsers[adminIdx].updatedAt = new Date().toISOString();
  
  // Save back to storage using full set
  const rawData = localStorage.getItem(USERS_KEY);
  const fullList: User[] = rawData ? JSON.parse(rawData) : [];
  const fullListIdx = fullList.findIndex(u => u.id === allUsers[adminIdx].id);
  if(fullListIdx !== -1) fullList[fullListIdx] = allUsers[adminIdx];
  localStorage.setItem(USERS_KEY, JSON.stringify(fullList));

  const storedCreds = localStorage.getItem(CREDS_KEY);
  let creds = storedCreds ? JSON.parse(storedCreds) : {};
  const currentPass = creds[oldEmail];
  if (oldEmail !== newEmail) delete creds[oldEmail];
  creds[newEmail] = newPassword ? newPassword : currentPass;
  localStorage.setItem(CREDS_KEY, JSON.stringify(creds));
  
  logActivity('Admin', 'Updated Credentials', newEmail, 'warning');
  return true;
};

// --- Payments ---
export const getPayments = (): Payment[] => {
  const data = localStorage.getItem(PAYMENTS_KEY);
  return data ? JSON.parse(data) : [];
};

export const savePayment = (paymentData: Omit<Payment, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>) => {
  const payments = getPayments();
  const newPayment = createEntity(paymentData);
  payments.push(newPayment);
  localStorage.setItem(PAYMENTS_KEY, JSON.stringify(payments));
  createNotification(paymentData.userId, `Payment request for ৳${paymentData.amount} submitted.`, 'info');
};

export const approvePayment = (paymentId: string) => {
  const payments = getPayments();
  const index = payments.findIndex(p => p.id === paymentId);
  if (index === -1) return;

  payments[index].status = 'approved';
  payments[index].updatedAt = new Date().toISOString();
  localStorage.setItem(PAYMENTS_KEY, JSON.stringify(payments));

  const users = getUsers(); // Get only active
  const userIndex = users.findIndex(u => u.id === payments[index].userId);
  if (userIndex !== -1) {
    const user = users[userIndex];
    if (!user.enrolledCourseIds.includes(payments[index].courseId)) {
      user.enrolledCourseIds.push(payments[index].courseId);
      saveUser(user); // Reuse saveUser to persist
    }
    
    logActivity('Admin', 'Approved Payment', `Trx: ${payments[index].transactionId}`);
    createNotification(user.id, `Congratulations! Payment for course enrolled successfully.`, 'success');
  }
};

export const rejectPayment = (paymentId: string) => {
  const payments = getPayments();
  const index = payments.findIndex(p => p.id === paymentId);
  if (index !== -1) {
    payments[index].status = 'rejected';
    payments[index].updatedAt = new Date().toISOString();
    localStorage.setItem(PAYMENTS_KEY, JSON.stringify(payments));
    
    logActivity('Admin', 'Rejected Payment', `Trx: ${payments[index].transactionId}`, 'warning');
    createNotification(payments[index].userId, `Your payment (Trx: ${payments[index].transactionId}) was rejected. Contact support.`, 'error');
  }
};

export const isPaymentPending = (userId: string, courseId: string): boolean => {
  const payments = getPayments();
  return payments.some(p => p.userId === userId && p.courseId === courseId && p.status === 'pending');
};

// --- Coupons ---
export const getCoupons = (): Coupon[] => {
    const data = localStorage.getItem(COUPONS_KEY);
    const coupons: Coupon[] = data ? JSON.parse(data) : [];
    return coupons.filter(c => !c.isDeleted);
};

export const saveCoupon = (couponData: Omit<Coupon, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>) => {
    const rawData = localStorage.getItem(COUPONS_KEY);
    const coupons: Coupon[] = rawData ? JSON.parse(rawData) : [];
    const newCoupon = createEntity(couponData);
    coupons.push(newCoupon);
    localStorage.setItem(COUPONS_KEY, JSON.stringify(coupons));
    logActivity('Admin', 'Created Coupon', couponData.code);
};

export const deleteCoupon = (id: string) => {
    const rawData = localStorage.getItem(COUPONS_KEY);
    const coupons: Coupon[] = rawData ? JSON.parse(rawData) : [];
    const index = coupons.findIndex(c => c.id === id);
    if(index !== -1) {
        coupons[index].isDeleted = true;
        coupons[index].updatedAt = new Date().toISOString();
        localStorage.setItem(COUPONS_KEY, JSON.stringify(coupons));
    }
};

// --- Reviews ---
export const getReviews = (courseId: string): Review[] => {
    const reviews: Review[] = JSON.parse(localStorage.getItem(REVIEWS_KEY) || '[]');
    return reviews.filter(r => r.courseId === courseId && !r.isDeleted);
};

export const addReview = (reviewData: Omit<Review, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>) => {
    const reviews = JSON.parse(localStorage.getItem(REVIEWS_KEY) || '[]');
    const newReview = createEntity(reviewData);
    reviews.unshift(newReview);
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
    
    // Update Course Rating Cache
    const courseReviews = reviews.filter((r: Review) => r.courseId === reviewData.courseId && !r.isDeleted);
    const avg = courseReviews.reduce((acc: number, r: Review) => acc + r.rating, 0) / courseReviews.length;
    
    const courses = getCourses();
    const cIdx = courses.findIndex(c => c.id === reviewData.courseId);
    if(cIdx !== -1) {
        courses[cIdx].rating = Number(avg.toFixed(1));
        courses[cIdx].reviewCount = courseReviews.length;
        // saveCourse not used here to avoid creating new ID, we manually update
        const rawData = localStorage.getItem(COURSES_KEY);
        const allCourses: Course[] = rawData ? JSON.parse(rawData) : [];
        const rawIdx = allCourses.findIndex(c => c.id === reviewData.courseId);
        if (rawIdx !== -1) {
            allCourses[rawIdx].rating = Number(avg.toFixed(1));
            allCourses[rawIdx].reviewCount = courseReviews.length;
            localStorage.setItem(COURSES_KEY, JSON.stringify(allCourses));
        }
    }
};

// --- General Utils ---
export const saveRememberedEmail = (email: string) => localStorage.setItem(REMEMBER_EMAIL_KEY, email);
export const getRememberedEmail = (): string => localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
export const clearRememberedEmail = () => localStorage.removeItem(REMEMBER_EMAIL_KEY);

export const getSupportTickets = (): SupportTicket[] => JSON.parse(localStorage.getItem(SUPPORT_KEY) || '[]');
export const saveSupportTicket = (ticket: Omit<SupportTicket, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>) => {
  const tickets = getSupportTickets(); // Raw list essentially
  const newTicket = createEntity(ticket);
  tickets.unshift(newTicket);
  localStorage.setItem(SUPPORT_KEY, JSON.stringify(tickets));
  createNotification(ticket.userId, 'Support ticket created. We will reply soon.', 'info');
};

export const getPosts = (): BlogPost[] => {
    const posts: BlogPost[] = JSON.parse(localStorage.getItem(POSTS_KEY) || '[]');
    return posts.filter(p => !p.isDeleted);
};
export const savePost = (postData: Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>) => {
    const posts: BlogPost[] = JSON.parse(localStorage.getItem(POSTS_KEY) || '[]');
    const newPost = createEntity(postData);
    posts.unshift(newPost);
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    logActivity('Admin', 'Published Post', postData.title);
};
export const deletePost = (id: string) => {
    const posts: BlogPost[] = JSON.parse(localStorage.getItem(POSTS_KEY) || '[]');
    const index = posts.findIndex(p => p.id === id);
    if(index !== -1) {
        posts[index].isDeleted = true;
        localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    }
};

export const getMessages = (): Message[] => JSON.parse(localStorage.getItem(MESSAGES_KEY) || '[]');
export const saveMessage = (msgData: Omit<Message, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>) => {
    const msgs = getMessages();
    const newMsg = createEntity(msgData);
    msgs.unshift(newMsg);
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(msgs));
};

export const getPolls = (): Poll[] => {
    const polls: Poll[] = JSON.parse(localStorage.getItem(POLLS_KEY) || '[]');
    return polls.filter(p => !p.isDeleted);
};
export const savePoll = (pollData: Omit<Poll, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>) => {
    const polls: Poll[] = JSON.parse(localStorage.getItem(POLLS_KEY) || '[]');
    const newPoll = createEntity(pollData);
    polls.unshift(newPoll);
    localStorage.setItem(POLLS_KEY, JSON.stringify(polls));
    logActivity('Admin', 'Created Poll', pollData.question);
};
export const deletePoll = (id: string) => {
    const polls: Poll[] = JSON.parse(localStorage.getItem(POLLS_KEY) || '[]');
    const index = polls.findIndex(p => p.id === id);
    if(index !== -1) {
        polls[index].isDeleted = true;
        localStorage.setItem(POLLS_KEY, JSON.stringify(polls));
    }
};
export const voteOnPoll = (pollId: string, optionId: string) => {
  const polls = getPolls();
  const pollIndex = polls.findIndex(p => p.id === pollId);
  if (pollIndex > -1) {
    const optionIndex = polls[pollIndex].options.findIndex(o => o.id === optionId);
    if (optionIndex > -1) {
      polls[pollIndex].options[optionIndex].votes += 1;
      const rawData = localStorage.getItem(POLLS_KEY);
      const allPolls: Poll[] = rawData ? JSON.parse(rawData) : [];
      const rawIdx = allPolls.findIndex(p => p.id === pollId);
      if(rawIdx !== -1) {
          allPolls[rawIdx].options[optionIndex].votes += 1;
          localStorage.setItem(POLLS_KEY, JSON.stringify(allPolls));
      }
      return true;
    }
  }
  return false;
};

// --- Community Logic ---
export const getCommunityPosts = (): CommunityPost[] => {
    const posts: CommunityPost[] = JSON.parse(localStorage.getItem(COMMUNITY_KEY) || '[]');
    return posts.filter(p => !p.isDeleted);
};

export const createCommunityPost = (postData: Omit<CommunityPost, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted' | 'comments' | 'likes' | 'views'>) => {
    const posts: CommunityPost[] = JSON.parse(localStorage.getItem(COMMUNITY_KEY) || '[]');
    const newPost: CommunityPost = {
        ...createEntity(postData),
        likes: [],
        comments: [],
        views: 0
    };
    posts.unshift(newPost);
    localStorage.setItem(COMMUNITY_KEY, JSON.stringify(posts));
};

export const likeCommunityPost = (postId: string, userId: string) => {
    const posts = getCommunityPosts(); // Gets filtered
    const rawData = localStorage.getItem(COMMUNITY_KEY);
    const allPosts: CommunityPost[] = rawData ? JSON.parse(rawData) : [];
    const index = allPosts.findIndex(p => p.id === postId);

    if (index !== -1) {
        const likes = allPosts[index].likes;
        if (likes.includes(userId)) {
            allPosts[index].likes = likes.filter(id => id !== userId);
        } else {
            allPosts[index].likes.push(userId);
        }
        allPosts[index].updatedAt = new Date().toISOString();
        localStorage.setItem(COMMUNITY_KEY, JSON.stringify(allPosts));
        return true;
    }
    return false;
};

export const addCommentToPost = (postId: string, commentData: Omit<PostComment, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>) => {
    const rawData = localStorage.getItem(COMMUNITY_KEY);
    const allPosts: CommunityPost[] = rawData ? JSON.parse(rawData) : [];
    const index = allPosts.findIndex(p => p.id === postId);

    if (index !== -1) {
        const newComment = createEntity(commentData);
        allPosts[index].comments.push(newComment);
        allPosts[index].updatedAt = new Date().toISOString();
        localStorage.setItem(COMMUNITY_KEY, JSON.stringify(allPosts));
        return true;
    }
    return false;
};

export const incrementPostView = (postId: string) => {
    const rawData = localStorage.getItem(COMMUNITY_KEY);
    const allPosts: CommunityPost[] = rawData ? JSON.parse(rawData) : [];
    const index = allPosts.findIndex(p => p.id === postId);

    if (index !== -1) {
        allPosts[index].views += 1;
        // Optimization: Don't update updatedAt for simple views to avoid cache thrashing logic if implemented
        localStorage.setItem(COMMUNITY_KEY, JSON.stringify(allPosts));
    }
};
