'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { userService, auditLogService } from '@/lib/db';
import type { User, UserRole } from '@/types';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  signUp: (email: string, password: string, role: UserRole) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch user data from Firestore
        const userData = await userService.getUser(firebaseUser.uid);
        
        if (userData) {
          setUser(userData);
          setFirebaseUser(firebaseUser);
        } else {
          // Create default user if doesn't exist
          await userService.createUser(
            firebaseUser.uid,
            firebaseUser.email || '',
            'public_user'
          );
          const newUserData = await userService.getUser(firebaseUser.uid);
          setUser(newUserData);
          setFirebaseUser(firebaseUser);
        }
      } else {
        setUser(null);
        setFirebaseUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, role: UserRole) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await userService.createUser(userCredential.user.uid, email, role);
    
    // Log signup
    await auditLogService.createLog({
      action: 'login',
      userId: userCredential.user.uid,
      userEmail: email,
      userRole: role,
      details: 'User signed up',
      timestamp: new Date(),
    });
  };

  const signIn = async (email: string, password: string) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userData = await userService.getUser(userCredential.user.uid);
    
    if (userData) {
      // Log login
      await auditLogService.createLog({
        action: 'login',
        userId: userCredential.user.uid,
        userEmail: email,
        userRole: userData.role,
        details: 'User logged in',
        timestamp: new Date(),
      });
    }
  };

  const signOut = async () => {
    if (user) {
      // Log logout
      await auditLogService.createLog({
        action: 'logout',
        userId: user.uid,
        userEmail: user.email,
        userRole: user.role,
        details: 'User logged out',
        timestamp: new Date(),
      });
    }
    
    await firebaseSignOut(auth);
  };

  const hasRole = (roles: UserRole[]): boolean => {
    return user ? roles.includes(user.role) : false;
  };

  const value = {
    user,
    firebaseUser,
    loading,
    signUp,
    signIn,
    signOut,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
