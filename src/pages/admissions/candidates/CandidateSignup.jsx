import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, UserPlus, CheckCircle, Mail } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import {
  Page,
  Card,
  CardContent,
  Stack,
  Flex,
  Inline,
  Center,
  ContentGrid,
  FormField,
  Input,
  Button,
  IconButton,
  Alert,
  LoadingSpinner,
  Description,
  Title,
  Muted,
  Text,
  Toast,
  useToast,
} from '../../../components/ui';

export default function CandidateSignup() {
  const { registerCandidate, isLoading, error, clearError } = useAuthStore();
  const { toastProps, showToast } = useToast();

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
      window.location.href = '/app';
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
      showToast('Les mots de passe ne correspondent pas', 'error');
      return;
    }

    if (formData.password.length < 8) {
      showToast('Le mot de passe doit contenir au moins 8 caracteres', 'error');
      return;
    }

    const registered = await registerCandidate({
      ...formData,
      invitationToken,
    });

    if (registered) {
      setSuccess(true);
      setTimeout(() => {
        window.location.href = '/app';
      }, 2000);
    }
  };

  if (success) {
    return (
      <Page className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <Center className="w-full max-w-md">
          <Card className="w-full text-center">
            <CardContent>
              <Stack gap={4}>
                <Center>
                  <Flex justify="center" className="w-16 h-16 bg-emerald-500/10 rounded-lg">
                    <CheckCircle size={18} strokeWidth={1.5} className="text-emerald-600" />
                  </Flex>
                </Center>
                <Stack gap={2}>
                  <Title className="text-2xl font-bold text-gray-900">Compte cree avec succes !</Title>
                  <Description>
                    Redirection vers votre portail candidat...
                  </Description>
                </Stack>
                <Center>
                  <LoadingSpinner size="md" />
                </Center>
              </Stack>
            </CardContent>
          </Card>
        </Center>
      </Page>
    );
  }

  return (
    <Page className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <Stack gap={8} className="w-full max-w-2xl">
        {/* Logo */}
        <Stack gap={4} className="text-center">
          <Center>
            <Flex justify="center" className="w-16 h-16 bg-primary-500/10 rounded-lg">
              <UserPlus size={18} strokeWidth={1.5} className="text-primary-500" />
            </Flex>
          </Center>
          <Stack gap={2}>
            <Title className="text-3xl font-bold text-gray-900">Bienvenue chez AEIG</Title>
            <Description>Creez votre compte candidat pour commencer votre preinscription</Description>
          </Stack>

          {invitationEmail && (
            <Center>
              <Card className="inline-flex">
                <Inline gap={2} className="px-3 py-2 text-primary-600 text-sm">
                  <Mail size={18} strokeWidth={1.5} />
                  <Text>Invitation envoyee a : {invitationEmail}</Text>
                </Inline>
              </Card>
            </Center>
          )}
        </Stack>

        {/* Signup form */}
        <Card className="p-8">
          <CardContent>
            <form onSubmit={handleSubmit}>
              <Stack gap={5}>
                {error && (
                  <Alert variant="error">
                    {error}
                  </Alert>
                )}

                <ContentGrid columns={2}>
                  <FormField label="Prenom" required>
                    <Input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="Jean"
                      required
                    />
                  </FormField>

                  <FormField label="Nom" required>
                    <Input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Kouassi"
                      required
                    />
                  </FormField>
                </ContentGrid>

                <FormField label="Email" required>
                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="jean.kouassi@email.com"
                    required
                    disabled={!!invitationEmail}
                    className={invitationEmail ? 'bg-gray-200 text-gray-500' : ''}
                  />
                </FormField>

                <FormField label="Telephone" required>
                  <Input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+225 XX XX XX XX XX"
                    required
                  />
                </FormField>

                <FormField label="Mot de passe" required>
                  <Stack gap={1}>
                    <Flex gap={0} className="relative">
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Entrez votre mot de passe"
                        required
                        minLength={8}
                        className="pr-12"
                      />
                      <IconButton
                        icon={showPassword ? EyeOff : Eye}
                        variant="ghost"
                        onClick={() => setShowPassword(!showPassword)}
                        type="button"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-primary-600 hover:text-primary-700"
                      />
                    </Flex>
                    <Muted>Minimum 8 caracteres</Muted>
                  </Stack>
                </FormField>

                <FormField label="Confirmer le mot de passe" required>
                  <Flex gap={0} className="relative">
                    <Input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirmez votre mot de passe"
                      required
                      className="pr-12"
                    />
                    <IconButton
                      icon={showConfirmPassword ? EyeOff : Eye}
                      variant="ghost"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      type="button"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-primary-600 hover:text-primary-700"
                    />
                  </Flex>
                </FormField>

                <Stack gap={4} className="pt-2">
                  <Button
                    type="submit"
                    variant="primary-solid"
                    size="lg"
                    icon={UserPlus}
                    loading={isLoading}
                    className="w-full"
                  >
                    {isLoading ? 'Creation du compte...' : 'Creer mon compte candidat'}
                  </Button>

                  <Center>
                    <Inline gap={1}>
                      <Muted className="text-sm text-gray-500">Vous avez deja un compte ?</Muted>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => window.location.href = '/app'}
                      >
                        Se connecter
                      </Button>
                    </Inline>
                  </Center>
                </Stack>
              </Stack>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <Center>
          <Muted className="text-gray-400 text-sm">
            2026 AEIG - African Excellence & Innovation Group
          </Muted>
        </Center>
      </Stack>
      <Toast {...toastProps} />
    </Page>
  );
}
