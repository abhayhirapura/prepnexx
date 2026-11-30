'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useUser, useClerk, useAuth as useClerkAuth } from '@clerk/nextjs';
import { apiFetch } from '@/utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();
  const { isLoaded, isSignedIn, userId, getToken } = useClerkAuth();
  const [profile, setProfile] = useState(null);
  const [syncError, setSyncError] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !userId) {
      setProfile(null);
      setSyncError(null);
      return;
    }

    const controller = new AbortController();
    async function loadProfile() {
      try {
        const res = await apiFetch('/api/auth/sync', { method: 'POST', signal: controller.signal }, getToken);
        const data = await res.json();
        if (!res.ok || data.user?.clerkId !== userId) throw new Error(data.message || 'Unable to sync your profile.');
        if (!controller.signal.aborted) {
          setProfile(data.user);
          setSyncError(null);
        }
      } catch (error) {
        if (!controller.signal.aborted) setSyncError(error.message);
      }
    }
    loadProfile();
    return () => controller.abort();
  }, [isLoaded, isSignedIn, userId, getToken, refreshCount]);

  const refreshProfile = useCallback(() => setRefreshCount(count => count + 1), []);
  const currentProfile = isSignedIn && profile?.clerkId === userId ? profile : null;
  const user = currentProfile || (isSignedIn && clerkUser?.id === userId ? {
    clerkId: userId,
    name: clerkUser.fullName || 'PrepNexx User',
    email: clerkUser.primaryEmailAddress?.emailAddress || '',
    profilePicture: clerkUser.imageUrl || '',
    role: 'student'
  } : null);
  const role = currentProfile?.role || 'student';

  return (
    <AuthContext.Provider value={{
      user,
      role,
      isAdmin: role === 'admin' || role === 'superadmin',
      loading: !isLoaded,
      syncError,
      getToken,
      logout: () => signOut({ redirectUrl: '/' }),
      updateLocalUser: updated => setProfile(current => current ? { ...current, ...updated } : current),
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
