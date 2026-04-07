import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getRoleInfo } from '../config/roles';
import { apiUrl } from '../config/api';
import { getStoredUTM, clearStoredUTM } from '../hooks/useUTMCapture';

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
      // token may be null when using httpOnly cookie auth
      handleOAuthCallback: (token, userData) => {
        set({
          token: token || 'cookie-auth',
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
          const utm = getStoredUTM();
          const response = await fetch(apiUrl('api/auth/register/candidate'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ ...candidateData, ...(utm && { utm }) }),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Erreur d\'inscription');
          }

          // Auto-login after registration
          if (utm) clearStoredUTM();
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
          const utm = getStoredUTM();
          const response = await fetch(apiUrl('api/auth/register/parent'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ ...parentData, ...(utm && { utm }) }),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Erreur d\'inscription');
          }

          // Auto-login after registration
          if (utm) clearStoredUTM();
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
          const utm = getStoredUTM();
          const response = await fetch(apiUrl('api/auth/register/partner'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ ...partnerData, ...(utm && { utm }) }),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Erreur d\'inscription');
          }

          if (utm) clearStoredUTM();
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
      // Permet de switcher entre rôles pour tester les portails
      // Note: changes only local state — JWT token on server stays unchanged
      setDevRole: (role, teams, rights) => {
        const currentUser = get().user;
        if (!currentUser) return;

        // Store original role/teams on first switch
        const originalRole = localStorage.getItem('devOriginalRole') || currentUser.role;
        const originalTeams = currentUser.__originalTeams ?? currentUser.teams;
        const originalRights = currentUser.__originalRights ?? currentUser.rights;
        if (!localStorage.getItem('devOriginalRole')) {
          localStorage.setItem('devOriginalRole', originalRole);
        }

        // If switching back to the original role+teams, just clear the dev override
        const teamsMatch = JSON.stringify(teams ?? []) === JSON.stringify(originalTeams ?? []);
        if (role === originalRole && teamsMatch) {
          get().clearDevRole();
          return;
        }

        // Update user with new role, teams, and rights
        set({
          user: {
            ...currentUser,
            role: role,
            teams: teams ?? currentUser.teams,
            rights: rights ?? currentUser.rights,
            roleInfo: getRoleInfo(role),
            __devMode: true,
            __originalRole: originalRole,
            __originalTeams: originalTeams,
            __originalRights: originalRights,
          }
        });

        // Store dev role override in localStorage so it survives page reload
        localStorage.setItem('devRoleOverride', role);
        if (teams !== undefined) {
          localStorage.setItem('devTeamsOverride', JSON.stringify(teams));
        }
        if (rights !== undefined) {
          localStorage.setItem('devRightsOverride', JSON.stringify(rights));
        }
      },

      clearDevRole: () => {
        const currentUser = get().user;
        if (!currentUser) return;

        const originalRole = localStorage.getItem('devOriginalRole') || currentUser.__originalRole || 'admin';

        set({
          user: {
            ...currentUser,
            role: originalRole,
            teams: currentUser.__originalTeams ?? currentUser.teams,
            rights: currentUser.__originalRights ?? currentUser.rights,
            roleInfo: getRoleInfo(originalRole),
            __devMode: false,
            __originalRole: undefined,
            __originalTeams: undefined,
            __originalRights: undefined,
          }
        });

        localStorage.removeItem('devRoleOverride');
        localStorage.removeItem('devOriginalRole');
        localStorage.removeItem('devTeamsOverride');
        localStorage.removeItem('devRightsOverride');
      },

      // Restore dev role on page load if exists
      restoreDevRole: () => {
        const devRole = localStorage.getItem('devRoleOverride');
        const devTeamsRaw = localStorage.getItem('devTeamsOverride');
        const currentUser = get().user;

        if (devRole && currentUser && currentUser.role !== devRole) {
          const originalRole = localStorage.getItem('devOriginalRole') || currentUser.role;
          const devTeams = devTeamsRaw ? JSON.parse(devTeamsRaw) : currentUser.teams;
          const devRightsRaw = localStorage.getItem('devRightsOverride');
          const devRights = devRightsRaw ? JSON.parse(devRightsRaw) : currentUser.rights;

          set({
            user: {
              ...currentUser,
              role: devRole,
              teams: devTeams,
              rights: devRights,
              roleInfo: getRoleInfo(devRole),
              __devMode: true,
              __originalRole: originalRole,
            }
          });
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

      // ==================== THEME ====================
      theme: localStorage.getItem('zeno-theme') || 'zeno',

      setTheme: (theme) => {
        localStorage.setItem('zeno-theme', theme);
        set({ theme });
        document.documentElement.setAttribute('data-theme', theme);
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

      // ==================== TEAM-BASED ACCESS ====================

      // Check if user has a specific team assignment
      hasTeam: (team) => {
        const user = get().user;
        if (!user) return false;
        if (user.role === 'director') return true; // Directors have all teams
        if (user.role === 'admin') return true; // Admins have all teams
        return user.teams?.includes(team) || false;
      },

      // Check if user has a specific right (for shared tools like CRM, Projects, etc.)
      hasRight: (right) => {
        const user = get().user;
        if (!user) return false;
        if (user.role === 'director' || user.role === 'admin') return true;
        return user.rights?.includes(right) || false;
      },

      // Check if pedagogo is assigned to specific promotion/cursus
      isPedagoAssignedTo: (promotionId, cursusId) => {
        const user = get().user;
        if (!user || !user.teams?.includes('pedagogy')) return false;
        if (user.role === 'director' || user.role === 'admin') return true;

        const assignments = user.pedagogyAssignments || {};

        // Check promotion assignment
        if (promotionId && assignments.promotions) {
          const promotionMatch = assignments.promotions.some(
            id => id === promotionId || id.toString() === promotionId.toString()
          );
          if (promotionMatch) return true;
        }

        // Check cursus assignment
        if (cursusId && assignments.cursuses) {
          const cursusMatch = assignments.cursuses.some(
            id => id === cursusId || id.toString() === cursusId.toString()
          );
          if (cursusMatch) return true;
        }

        return false;
      },

      // Get all teams for current user
      getUserTeams: () => {
        const user = get().user;
        if (!user) return [];
        if (user.role === 'director' || user.role === 'admin') {
          return ['pedagogy', 'career', 'campus', 'admission', 'finance'];
        }
        return user.teams || [];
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
        theme: state.theme,
      }),
    }
  )
);
