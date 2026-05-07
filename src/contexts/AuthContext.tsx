import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@/types';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { RootState } from '@/redux/store';
import { getCurrentUserRequest } from '@/redux/slices/userSlice'

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const user: User | null = useAppSelector((state: RootState) => state.user.currentUser);
  const isLoading = useAppSelector((state: RootState) => state.user.isLoading);

  const dispatch = useAppDispatch();

  const loadUser = async () => {
    try {
      const results = await dispatch(getCurrentUserRequest());
    } catch (err) {
      console.error("Error fetching buyer bids:", err);
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    loadUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
