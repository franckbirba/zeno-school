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
      candidates: [], // Store des candidats inscrits

      login: async (email, password) => {
        set({ isLoading: true, error: null });

        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // Vérifier d'abord dans les utilisateurs staff
        let user = users.find(u => u.email === email && u.password === password);

        // Si non trouvé, vérifier dans les candidats
        if (!user) {
          const candidates = get().candidates;
          const candidate = candidates.find(c => c.email === email && c.password === password);

          if (candidate) {
            user = {
              ...candidate,
              role: 'candidate',
            };
          }
        }

        if (user) {
          const { password: _, ...userWithoutPassword } = user;
          set({
            user: {
              ...userWithoutPassword,
              roleInfo: user.role === 'candidate'
                ? { name: 'Candidat', color: 'violet' }
                : roles[user.role],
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

      registerCandidate: async (candidateData) => {
        set({ isLoading: true, error: null });

        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 800));

        const candidates = get().candidates;

        // Vérifier si l'email existe déjà
        const existingCandidate = candidates.find(c => c.email === candidateData.email);
        if (existingCandidate) {
          set({
            error: 'Un compte existe déjà avec cet email',
            isLoading: false,
          });
          return false;
        }

        // Créer le nouveau candidat
        const newCandidate = {
          id: `candidate_${Date.now()}`,
          firstName: candidateData.firstName,
          lastName: candidateData.lastName,
          email: candidateData.email,
          phone: candidateData.phone,
          password: candidateData.password,
          invitationToken: candidateData.invitationToken,
          createdAt: new Date().toISOString(),
          status: 'pending', // pending, submitted, accepted, rejected
          completedSteps: {
            registration: true,
            form: false,
            test: false,
            submission: false,
          },
        };

        // Ajouter aux candidats
        set(state => ({
          candidates: [...state.candidates, newCandidate],
          isLoading: false,
        }));

        // Auto-login après inscription
        const { password: _, ...candidateWithoutPassword } = newCandidate;
        set({
          user: {
            ...candidateWithoutPassword,
            role: 'candidate',
            roleInfo: { name: 'Candidat', color: 'violet' },
          },
          isAuthenticated: true,
        });

        return true;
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
        if (user.role === 'candidate') return false; // Candidats n'ont pas de permissions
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
        candidates: state.candidates, // Persister les candidats
      }),
    }
  )
);
