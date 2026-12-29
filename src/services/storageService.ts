import type { DatabaseState } from '../types';
import { createSeedDatabase } from '../data/seedData';

const DB_STORAGE_KEY = 'productpass_db_v1';
const SESSION_STORAGE_KEY = 'productpass_session_user_id_v1';

export const storageService = {
  loadDatabase(): DatabaseState {
    try {
      const raw = localStorage.getItem(DB_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DatabaseState;
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.users)) {
          return parsed;
        }
      }
    } catch {
      // Fallback to fresh seed data if storage is unavailable or corrupted
    }
    const seed = createSeedDatabase();
    this.saveDatabase(seed);
    return seed;
  },

  saveDatabase(db: DatabaseState): void {
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore quota errors gracefully
    }
  },

  resetDatabase(): DatabaseState {
    const seed = createSeedDatabase();
    this.saveDatabase(seed);
    return seed;
  },

  getSessionUserId(): string | null {
    try {
      return localStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  },

  setSessionUserId(userId: string | null): void {
    try {
      if (userId) {
        localStorage.setItem(SESSION_STORAGE_KEY, userId);
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  },
};
