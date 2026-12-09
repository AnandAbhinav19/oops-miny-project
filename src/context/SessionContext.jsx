import { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { apiRequest } from '../services/api';

const SessionContext = createContext(null);
const SESSION_KEY = 'sidebyside.session';

export function SessionProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function restore() {
      try {
        const stored = await SecureStore.getItemAsync(SESSION_KEY);
        if (!stored) return;
        const savedSession = JSON.parse(stored);
        if (!savedSession.token || !savedSession.user) throw new Error('Saved session is incomplete.');
        if (active) setSession(savedSession);

        try {
          const current = await apiRequest('/auth/me', { token: savedSession.token });
          const refreshed = { ...savedSession, user: current.user };
          if (active) {
            setSession(refreshed);
            await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(refreshed));
          }
        } catch (error) {
          if (error.message.includes('session has expired') || error.message.includes('account could not be found')) {
            await SecureStore.deleteItemAsync(SESSION_KEY);
            if (active) setSession(null);
          }
          // Keep the locally stored profile when the API is temporarily offline.
        }
      } catch {
        await SecureStore.deleteItemAsync(SESSION_KEY);
      } finally {
        if (active) setIsReady(true);
      }
    }

    restore();
    return () => { active = false; };
  }, []);

  async function authenticate(mode, values) {
    const path = mode === 'register' ? '/auth/register' : '/auth/login';
    const payload = await apiRequest(path, { method: 'POST', body: values });
    const nextSession = { token: payload.token, user: payload.user };
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    return payload.user;
  }

  async function updateProfile(values) {
    const payload = await apiRequest('/profile', { token: session.token, method: 'PATCH', body: values });
    const nextSession = { ...session, user: payload.user };
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    return payload.user;
  }

  async function signOut() {
    await SecureStore.deleteItemAsync(SESSION_KEY);
    setSession(null);
  }

  const value = {
    isReady,
    token: session?.token || '',
    user: session?.user || null,
    authenticate,
    updateProfile,
    signOut,
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used inside SessionProvider.');
  return context;
}
