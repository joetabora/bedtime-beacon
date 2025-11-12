'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

/**
 * UserContext
 * 
 * Manages user authentication and premium status.
 * This is a mock implementation for demo purposes - in production, you'd use a real auth system.
 * 
 * Features:
 * - User authentication state (logged in, guest, premium)
 * - Free story limits (3 stories per day for free users)
 * - Premium status tracking
 * - Session persistence (localStorage)
 */

interface User {
  email: string | null;
  isPremium: boolean;
  isGuest: boolean;
  storiesGeneratedToday: number;
  lastResetDate: string;
}

interface UserContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  loginAsGuest: () => void;
  logout: () => void;
  upgradeToPremium: () => void;
  canGenerateStory: () => boolean;
  incrementStoryCount: () => void;
  resetDailyLimit: () => void;
  resetDay: () => void; // For testing/demo purposes
}

const UserContext = createContext<UserContextType | undefined>(undefined);

/**
 * UserProvider Component
 * 
 * Wraps the app and provides user authentication and premium status.
 */
export function UserProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('bedtimeBeacon_user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        // Check if daily limit needs reset
        const today = new Date().toDateString();
        if (parsedUser.lastResetDate !== today) {
          parsedUser.storiesGeneratedToday = 0;
          parsedUser.lastResetDate = today;
        }
        setUser(parsedUser);
      } catch (error) {
        console.error('Error loading user:', error);
      }
    }
  }, []);

  // Save user to localStorage whenever it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('bedtimeBeacon_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('bedtimeBeacon_user');
    }
  }, [user]);

  /**
   * Login function (mock - no real authentication)
   */
  const login = async (email: string, password: string) => {
    // Mock login - in production, call your auth API
    const storedUser = localStorage.getItem(`bedtimeBeacon_user_${email}`);
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      router.push('/dashboard');
    } else {
      throw new Error('Invalid email or password');
    }
  };

  /**
   * Signup function (mock - creates a new user)
   */
  const signup = async (email: string, password: string) => {
    // Mock signup - in production, call your auth API
    const newUser: User = {
      email,
      isPremium: false,
      isGuest: false,
      storiesGeneratedToday: 0,
      lastResetDate: new Date().toDateString(),
    };
    localStorage.setItem(`bedtimeBeacon_user_${email}`, JSON.stringify(newUser));
    setUser(newUser);
    router.push('/dashboard');
  };

  /**
   * Login as guest (free trial)
   */
  const loginAsGuest = () => {
    const guestUser: User = {
      email: null,
      isPremium: false,
      isGuest: true,
      storiesGeneratedToday: 0,
      lastResetDate: new Date().toDateString(),
    };
    setUser(guestUser);
    router.push('/dashboard');
  };

  /**
   * Logout function
   */
  const logout = () => {
    setUser(null);
    router.push('/');
  };

  /**
   * Upgrade to premium (mock)
   */
  const upgradeToPremium = () => {
    if (user) {
      const updatedUser = { ...user, isPremium: true };
      setUser(updatedUser);
      if (user.email) {
        localStorage.setItem(`bedtimeBeacon_user_${user.email}`, JSON.stringify(updatedUser));
      }
    }
  };

  /**
   * Check if user can generate a story (free users have 3/day limit)
   */
  const canGenerateStory = (): boolean => {
    if (!user) return false;
    if (user.isPremium) return true;
    return user.storiesGeneratedToday < 3;
  };

  /**
   * Increment story count for free users
   */
  const incrementStoryCount = () => {
    if (user && !user.isPremium) {
      const updatedUser = {
        ...user,
        storiesGeneratedToday: user.storiesGeneratedToday + 1,
      };
      setUser(updatedUser);
      if (user.email) {
        localStorage.setItem(`bedtimeBeacon_user_${user.email}`, JSON.stringify(updatedUser));
      }
    }
  };

  /**
   * Reset daily limit (called at midnight)
   */
  const resetDailyLimit = () => {
    if (user && !user.isPremium) {
      const today = new Date().toDateString();
      if (user.lastResetDate !== today) {
        const updatedUser = {
          ...user,
          storiesGeneratedToday: 0,
          lastResetDate: today,
        };
        setUser(updatedUser);
        if (user.email) {
          localStorage.setItem(`bedtimeBeacon_user_${user.email}`, JSON.stringify(updatedUser));
        }
      }
    }
  };

  /**
   * Reset day for testing/demo purposes
   * Manually resets the daily story count (useful for testing)
   */
  const resetDay = () => {
    if (user && !user.isPremium) {
      const updatedUser = {
        ...user,
        storiesGeneratedToday: 0,
        lastResetDate: new Date().toDateString(),
      };
      setUser(updatedUser);
      if (user.email) {
        localStorage.setItem(`bedtimeBeacon_user_${user.email}`, JSON.stringify(updatedUser));
      } else {
        // For guest users, update localStorage directly
        localStorage.setItem('bedtimeBeacon_user', JSON.stringify(updatedUser));
      }
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        login,
        signup,
        loginAsGuest,
        logout,
        upgradeToPremium,
        canGenerateStory,
        incrementStoryCount,
        resetDailyLimit,
        resetDay,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

/**
 * useUser Hook
 * 
 * Custom hook to access user context
 */
export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}

