import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { DatabaseState, User, UserRole } from '../types';
import { storageService } from '../services/storageService';
import { generateId } from '../utils/formatters';

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  organization?: string;
  phone?: string;
  location?: string;
}

interface AuthContextValue {
  user: User | null;
  users: User[];
  isAuthenticated: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: User };
  loginAsRole: (role: UserRole) => User | null;
  register: (payload: RegisterPayload) => { ok: boolean; error?: string; user?: User };
  logout: () => void;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'organization' | 'phone' | 'location' | 'password'>>) => void;
  syncUsers: (updater: (users: User[]) => User[]) => void;
  refreshFromStorage: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>(() => storageService.loadDatabase().users);
  const [user, setUser] = useState<User | null>(() => {
    const db = storageService.loadDatabase();
    const sessionId = storageService.getSessionUserId();
    if (!sessionId) return null;
    const activeUser = db.users.find((u) => u.id === sessionId && u.status === 'active') ?? null;
    if (!activeUser) {
      storageService.setSessionUserId(null);
    }
    return activeUser;
  });

  const persistUsers = useCallback((nextUsers: User[]) => {
    const db: DatabaseState = storageService.loadDatabase();
    db.users = nextUsers;
    storageService.saveDatabase(db);
    setUsers(nextUsers);
  }, []);

  const refreshFromStorage = useCallback(() => {
    const db = storageService.loadDatabase();
    setUsers(db.users);
    if (user) {
      const updated = db.users.find((u) => u.id === user.id && u.status === 'active') ?? null;
      if (!updated) {
        storageService.setSessionUserId(null);
      }
      setUser(updated);
    }
  }, [user]);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'productpass_db_v1') {
        refreshFromStorage();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [refreshFromStorage]);

  const login = useCallback((email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    const db = storageService.loadDatabase();
    const matched = db.users.find((u) => u.email.toLowerCase() === normalized);
    if (!matched) {
      return { ok: false, error: 'No account found for that email address.' };
    }
    if (matched.status === 'suspended') {
      return { ok: false, error: 'This account has been suspended. Contact an administrator.' };
    }
    if (matched.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    storageService.setSessionUserId(matched.id);
    setUsers(db.users);
    setUser(matched);
    return { ok: true, user: matched };
  }, []);

  const loginAsRole = useCallback((role: UserRole) => {
    const db = storageService.loadDatabase();
    const matched = db.users.find((u) => u.role === role && u.status === 'active') ?? null;
    if (matched) {
      storageService.setSessionUserId(matched.id);
      setUsers(db.users);
      setUser(matched);
    }
    return matched;
  }, []);

  const register = useCallback((payload: RegisterPayload) => {
    const normalized = payload.email.trim().toLowerCase();
    const db = storageService.loadDatabase();
    if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser: User = {
      id: generateId('USR'),
      name: payload.name.trim(),
      email: normalized,
      password: payload.password,
      role: payload.role,
      organization: payload.organization?.trim() || undefined,
      phone: payload.phone?.trim() || undefined,
      location: payload.location?.trim() || undefined,
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0],
    };
    const nextUsers = [newUser, ...db.users];
    persistUsers(nextUsers);
    storageService.setSessionUserId(newUser.id);
    setUser(newUser);
    return { ok: true, user: newUser };
  }, [persistUsers]);

  const logout = useCallback(() => {
    storageService.setSessionUserId(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (updates: Partial<Pick<User, 'name' | 'organization' | 'phone' | 'location' | 'password'>>) => {
      if (!user) return;
      const db = storageService.loadDatabase();
      const nextUsers = db.users.map((u) => (u.id === user.id ? { ...u, ...updates } : u));
      persistUsers(nextUsers);
      const updated = nextUsers.find((u) => u.id === user.id) ?? null;
      setUser(updated);
    },
    [user, persistUsers]
  );

  const syncUsers = useCallback(
    (updater: (prev: User[]) => User[]) => {
      const db = storageService.loadDatabase();
      const nextUsers = updater(db.users);
      persistUsers(nextUsers);
      if (user) {
        const current = nextUsers.find((u) => u.id === user.id) ?? null;
        setUser(current);
      }
    },
    [persistUsers, user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        users,
        isAuthenticated: Boolean(user),
        login,
        loginAsRole,
        register,
        logout,
        updateProfile,
        syncUsers,
        refreshFromStorage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
