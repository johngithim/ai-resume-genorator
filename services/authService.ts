import type { User } from '../types';

const USER_KEY = 'resume_ai_user';

export const authService = {
  login: async (email: string, password?: string): Promise<User> => {
    // In a real app, you'd validate the password. Here we just simulate a successful login.
    console.log(`Simulating login for ${email} with password: ${password}`);
    return new Promise((resolve) => {
      setTimeout(() => {
        const user: User = { id: crypto.randomUUID(), email };
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        resolve(user);
      }, 500);
    });
  },

  logout: (): void => {
    localStorage.removeItem(USER_KEY);
  },

  getCurrentUser: (): User | null => {
    const userJson = localStorage.getItem(USER_KEY);
    if (userJson) {
      try {
        return JSON.parse(userJson) as User;
      } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        return null;
      }
    }
    return null;
  },
};
