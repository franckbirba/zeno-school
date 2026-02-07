import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, UserPlus, AlertCircle, CheckCircle, Mail } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { LoadingSpinner } from '../components/ui';

export default function CandidateSignup() {
  const { registerCandidate, isLoading, error, clearError } = useAuthStore();

  // Token d'invitation depuis l'URL
  const searchParams = new URLSearchParams(window.location.search);
  const invitationToken = searchParams.get('token');
  const invitationEmail = searchParams.get('email');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: invitationEmail || '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!invitationToken) {
      // Rediriger si pas de token d'invitation
      window.location.href = '/';
    }
  }, [invitationToken]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();

    // Validation
    if (formData.password !== formData.confirmPassword) {
      alert('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.password.length < 8) {
      alert('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    const registered = await registerCandidate({
      ...formData,
      invitationToken,
    });

    if (registered) {
      setSuccess(true);
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="border border-gray-100 rounded-lg p-8 max-w-md w-full text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/10 rounded-lg mb-4">
            <CheckCircle size={14} strokeWidth={1.5} className="text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Compte cree avec succes !</h2>
          <p className="text-sm text-gray-500 mb-4">
            Redirection vers votre portail candidat...
          </p>
          <LoadingSpinner size="md" className="mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-500/10 rounded-lg mb-4">
            <UserPlus size={14} strokeWidth={1.5} className="text-primary-500" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Bienvenue chez AEIG</h1>
          <p className="text-sm text-gray-500 mt-2">Creez votre compte candidat pour commencer votre preinscription</p>

          {invitationEmail && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-2 border border-gray-100 rounded-lg text-primary-600 text-sm">
              <Mail size={14} strokeWidth={1.5} />
              Invitation envoyee a : {invitationEmail}
            </div>
          )}
        </div>

        {/* Signup form */}
        <div className="border border-gray-100 rounded-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3 border border-red-200 rounded-lg text-red-600 text-sm">
                <AlertCircle size={14} strokeWidth={1.5} />
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prenom *
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg w-full border border-gray-200 focus:outline-none focus:border-gray-400"
                  placeholder="Jean"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom *
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg w-full border border-gray-200 focus:outline-none focus:border-gray-400"
                  placeholder="Kouassi"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg w-full border border-gray-200 focus:outline-none focus:border-gray-400 disabled:bg-gray-200 disabled:text-gray-500"
                placeholder="jean.kouassi@email.com"
                required
                disabled={!!invitationEmail}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Telephone *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg w-full border border-gray-200 focus:outline-none focus:border-gray-400"
                placeholder="+225 XX XX XX XX XX"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mot de passe *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg w-full pr-12 border border-gray-200 focus:outline-none focus:border-gray-400"
                  placeholder="Entrez votre mot de passe"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-primary-600 hover:text-primary-700 transition-colors"
                >
                  {showPassword ? <EyeOff size={14} strokeWidth={1.5} /> : <Eye size={14} strokeWidth={1.5} />}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">Minimum 8 caracteres</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirmer le mot de passe *
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg w-full pr-12 border border-gray-200 focus:outline-none focus:border-gray-400"
                  placeholder="Confirmez votre mot de passe"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-primary-600 hover:text-primary-700 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={14} strokeWidth={1.5} /> : <Eye size={14} strokeWidth={1.5} />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="px-3 py-2 text-sm bg-gray-900 text-white rounded-lg w-full flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Creation du compte...
                  </>
                ) : (
                  <>
                    <UserPlus size={14} strokeWidth={1.5} />
                    Creer mon compte candidat
                  </>
                )}
              </button>
            </div>

            <div className="text-center text-sm text-gray-500">
              Vous avez deja un compte ?{' '}
              <button
                type="button"
                onClick={() => window.location.href = '/'}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors"
              >
                Se connecter
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-400 text-sm mt-8">
          2026 AEIG - African Excellence & Innovation Group
        </p>
      </div>
    </div>
  );
}
