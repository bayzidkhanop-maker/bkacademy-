
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, AuthState } from '../types';
import { getUsers, saveUser, initializeStorage, updateAdminCredentials, updateUserPassword } from '../utils/storage';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (user: User) => void;
  changeAdminDetails: (newEmail: string, newPassword?: string) => boolean;
  changePassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Use lazy initialization to check session immediately before render
  const [state, setState] = useState<AuthState>(() => {
    // 1. Ensure Database mock is initialized
    initializeStorage();
    
    // 2. Check for active session
    const storedUserSession = localStorage.getItem('bk_current_user');
    
    if (storedUserSession) {
      try {
        const sessionUser = JSON.parse(storedUserSession);
        
        // 3. Verify user exists and get fresh data
        const allUsers = getUsers();
        const freshUserData = allUsers.find(u => u.id === sessionUser.id);

        if (freshUserData) {
          // Valid session
          localStorage.setItem('bk_current_user', JSON.stringify(freshUserData));
          return {
            user: freshUserData,
            isAuthenticated: true,
            isLoading: false,
          };
        } else {
          // Invalid/Stale session (user deleted?)
          localStorage.removeItem('bk_current_user');
        }
      } catch (e) {
        localStorage.removeItem('bk_current_user');
      }
    }

    // Default state: not authenticated
    return {
      user: null,
      isAuthenticated: false,
      isLoading: false,
    };
  });

  const login = async (email: string, password: string): Promise<boolean> => {
    // Refresh user list from storage
    const users = getUsers();
    const user = users.find(u => u.email === email);
    
    const storedCreds = localStorage.getItem('bk_user_creds');
    const creds = storedCreds ? JSON.parse(storedCreds) : {};
    
    // Check credentials
    if (user && creds[email] === password) {
      // PERSISTENT SESSION: Save to localStorage
      localStorage.setItem('bk_current_user', JSON.stringify(user));
      setState({ user, isAuthenticated: true, isLoading: false });
      return true;
    }

    return false;
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    // Double check directly from storage to prevent race conditions or stale state
    const users = getUsers();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return false; // User already exists
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      role: UserRole.STUDENT,
      enrolledCourseIds: [],
      joinedDate: new Date().toISOString(),
      avatar: '',
      bio: 'New Student at BK Academy',
      location: 'Bangladesh',
      jobTitle: 'Learner',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };

    // 1. Save to "Database"
    saveUser(newUser);

    // 2. Save Password
    const storedCreds = localStorage.getItem('bk_user_creds');
    const creds = storedCreds ? JSON.parse(storedCreds) : {};
    creds[email] = password;
    localStorage.setItem('bk_user_creds', JSON.stringify(creds));

    // 3. Create Session (Auto Login)
    localStorage.setItem('bk_current_user', JSON.stringify(newUser));
    setState({ user: newUser, isAuthenticated: true, isLoading: false });
    return true;
  };

  const logout = () => {
    localStorage.removeItem('bk_current_user');
    setState({ user: null, isAuthenticated: false, isLoading: false });
  };

  const updateUser = (updatedUser: User) => {
    // 1. Update session storage
    localStorage.setItem('bk_current_user', JSON.stringify(updatedUser));
    
    // 2. Update persistent storage (database mock)
    saveUser(updatedUser); 
    
    // 3. Update React State to reflect changes immediately in UI
    setState(prev => ({ ...prev, user: updatedUser }));
  };

  const changeAdminDetails = (newEmail: string, newPassword?: string): boolean => {
    if (!state.user || state.user.role !== UserRole.ADMIN) return false;
    
    const success = updateAdminCredentials(state.user.email, newEmail, newPassword);
    if (success) {
        // Update local session
        const updatedUser = { ...state.user, email: newEmail };
        localStorage.setItem('bk_current_user', JSON.stringify(updatedUser));
        setState(prev => ({ ...prev, user: updatedUser }));
    }
    return success;
  };

  const changePassword = async (oldPassword: string, newPassword: string): Promise<boolean> => {
      if (!state.user) return false;
      const success = updateUserPassword(state.user.email, oldPassword, newPassword);
      return success;
  };

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, updateUser, changeAdminDetails, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
