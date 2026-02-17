import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getRoleInfo } from '../config/roles';
import { apiUrl } from '../config/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // ==================== LOGIN/PASSWORD ====================
      login: async (email, password) => {
        set({ isLoading: true, error: null });

        try {
          const response = await fetch(apiUrl('api/auth/login'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Erreur de connexion');
          }

          // Store token and user
          set({
            token: data.token,
            user: {
              ...data.user,
              roleInfo: getRoleInfo(data.user.role),
            },
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          return true;
        } catch (error) {
          set({
            error: error.message,
            isLoading: false,
          });
          return false;
        }
      },

      // ==================== MICROSOFT OAUTH ====================
      loginWithMicrosoft: async () => {
        set({ isLoading: true, error: null });

        try {
          // Get OAuth URL from backend
          const response = await fetch(apiUrl('api/auth/microsoft'));
          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Erreur d\'initialisation OAuth');
          }

          // Redirect to Microsoft login
          window.location.href = data.authUrl;
        } catch (error) {
          set({
            error: error.message,
            isLoading: false,
          });
        }
      },

      // ==================== GOOGLE OAUTH ====================
      loginWithGoogle: async () => {
        set({ isLoading: true, error: null });

        try {
          // Get OAuth URL from backend
          const response = await fetch(apiUrl('api/auth/google'));
          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Erreur d\'initialisation OAuth');
          }

          // Redirect to Google login
          window.location.href = data.authUrl;
        } catch (error) {
          set({
            error: error.message,
            isLoading: false,
          });
        }
      },

      // Handle OAuth callback (called from callback route)
      handleOAuthCallback: (token, userData) => {
        set({
          token,
          user: {
            ...userData,
            roleInfo: getRoleInfo(userData.role),
          },
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      },

      // ==================== REGISTRATION ====================
      registerCandidate: async (candidateData) => {
        set({ isLoading: true, error: null });

        try {
          const response = await fetch(apiUrl('api/auth/register/candidate'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(candidateData),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Erreur d\'inscription');
          }

          // Auto-login after registration
          set({
            token: data.token,
            user: {
              ...data.candidate,
              roleInfo: { name: 'Candidat', color: 'violet' },
            },
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          return true;
        } catch (error) {
          set({
            error: error.message,
            isLoading: false,
          });
          return false;
        }
      },

      registerParent: async (parentData) => {
        set({ isLoading: true, error: null });

        try {
          const response = await fetch(apiUrl('api/auth/register/parent'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(parentData),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Erreur d\'inscription');
          }

          // Auto-login after registration
          set({
            token: data.token,
            user: {
              ...data.parent,
              roleInfo: { name: 'Parent', color: 'green' },
            },
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          return true;
        } catch (error) {
          set({
            error: error.message,
            isLoading: false,
          });
          return false;
        }
      },

      registerPartner: async (partnerData) => {
        set({ isLoading: true, error: null });

        try {
          const response = await fetch(apiUrl('api/auth/register/partner'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(partnerData),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Erreur d\'inscription');
          }

          set({
            isLoading: false,
            error: null,
          });

          // Don't auto-login for partners (pending approval)
          return { success: true, message: data.message };
        } catch (error) {
          set({
            error: error.message,
            isLoading: false,
          });
          return { success: false, error: error.message };
        }
      },

      // ==================== LOGOUT ====================
      logout: async () => {
        const token = get().token;

        if (token) {
          try {
            await fetch(apiUrl('api/auth/logout'), {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
              },
            });
          } catch (error) {
            console.error('Logout error:', error);
          }
        }

        // Clear dev role override on logout
        localStorage.removeItem('devRoleOverride');
        localStorage.removeItem('devOriginalRole');

        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      // ==================== DEV MODE - ROLE SWITCHING ====================
      // DEV ONLY: Permet de switcher entre rôles pour tester les portails
      setDevRole: (role) => {
        // Only allow in development mode
        if (import.meta.env.DEV) {
          const currentUser = get().user;
          if (!currentUser) return;

          // Store original role on first switch
          const originalRole = localStorage.getItem('devOriginalRole') || currentUser.role;
          if (!localStorage.getItem('devOriginalRole')) {
            localStorage.setItem('devOriginalRole', originalRole);
          }

          // Update user with new role
          set({
            user: {
              ...currentUser,
              role: role,
              roleInfo: getRoleInfo(role),
              __devMode: true,
              __originalRole: originalRole,
            }
          });

          // Store dev role override
          localStorage.setItem('devRoleOverride', role);
        }
      },

      clearDevRole: () => {
        if (import.meta.env.DEV) {
          const currentUser = get().user;
          if (!currentUser) return;

          const originalRole = localStorage.getItem('devOriginalRole') || currentUser.__originalRole || 'admin';

          set({
            user: {
              ...currentUser,
              role: originalRole,
              roleInfo: getRoleInfo(originalRole),
              __devMode: false,
              __originalRole: undefined,
            }
          });

          localStorage.removeItem('devRoleOverride');
          localStorage.removeItem('devOriginalRole');
        }
      },

      // Restore dev role on page load if exists
      restoreDevRole: () => {
        if (import.meta.env.DEV) {
          const devRole = localStorage.getItem('devRoleOverride');
          const currentUser = get().user;

          if (devRole && currentUser && currentUser.role !== devRole) {
            const originalRole = localStorage.getItem('devOriginalRole') || currentUser.role;

            set({
              user: {
                ...currentUser,
                role: devRole,
                roleInfo: getRoleInfo(devRole),
                __devMode: true,
                __originalRole: originalRole,
              }
            });
          }
        }
      },

      // ==================== TOKEN MANAGEMENT ====================
      refreshToken: async () => {
        const token = get().token;

        if (!token) return false;

        try {
          const response = await fetch(apiUrl('api/auth/refresh-token'), {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error('Token refresh failed');
          }

          set({ token: data.token });
          return true;
        } catch (error) {
          // Token expired, logout
          get().logout();
          return false;
        }
      },

      // Fetch current user (validate token)
      fetchCurrentUser: async () => {
        const token = get().token;

        if (!token) {
          set({ isAuthenticated: false, user: null });
          return false;
        }

        try {
          const response = await fetch(apiUrl('api/auth/me'), {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            throw new Error('Invalid token');
          }

          const data = await response.json();

          set({
            user: {
              ...data.user,
              roleInfo: getRoleInfo(data.user.role),
            },
            isAuthenticated: true,
          });

          return true;
        } catch (error) {
          // Invalid token, logout
          get().logout();
          return false;
        }
      },

      // ==================== PERMISSIONS ====================
      clearError: () => set({ error: null }),

      hasPermission: (permission) => {
        const user = get().user;
        if (!user) return false;
        if (user.role === 'candidate' || user.role === 'parent' || user.role === 'partner') return false;
        if (user.permissions?.includes('all')) return true;
        return user.permissions?.includes(permission) || false;
      },

      isRole: (role) => {
        const user = get().user;
        if (!user) return false;
        return user.role === role;
      },

      // Get authorization header for API calls
      getAuthHeader: () => {
        const token = get().token;
        return token ? { 'Authorization': `Bearer ${token}` } : {};
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
