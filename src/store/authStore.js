import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { users, roles } from '../data/mockData';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });

        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 500));

        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
          const { password: _, ...userWithoutPassword } = user;
          set({
            user: {
              ...userWithoutPassword,
              roleInfo: roles[user.role],
            },
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        } else {
          set({
            error: 'Email ou mot de passe incorrect',
            isLoading: false,
          });
          return false;
        }
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          error: null,
        });
      },

      clearError: () => set({ error: null }),

      hasPermission: (permission) => {
        const user = get().user;
        if (!user) return false;
        if (user.permissions.includes('all')) return true;
        return user.permissions.includes(permission);
      },

      isRole: (role) => {
        const user = get().user;
        if (!user) return false;
        return user.role === role;
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
