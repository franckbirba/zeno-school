import React from 'react';
import { User, MapPin, GraduationCap, School, Heart, Target, CreditCard, BookOpen, AlertTriangle } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Alert,
  FormField,
  Input,
  Select,
  SearchableSelect,
  Stack,
  Inline,
  Grid,
  Center,
  Checkbox,
  Muted,
  ChipInput,
} from '../../../components/ui';
import { WEST_AFRICAN_COUNTRIES, SPORTS } from './admissionFormConstants';

// ---------------------------------------------------------------------------
// Local helper components (used only within step renderers)
// ---------------------------------------------------------------------------

function SectionHeader({ icon: Icon, title, description }) {
  return (
    <CardHeader>
      <Inline gap={3} align="start">
        <Center className="p-2 bg-primary-500/10 rounded-xl">
          <Icon size={20} strokeWidth={1.75} className="text-primary-600" />
        </Center>
        <Stack gap={0}>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </Stack>
      </Inline>
    </CardHeader>
  );
}

// Local RadioGroup using Checkbox as radio buttons (NOT the UI library RadioGroup)
function LocalRadioGroup({ label, value, onChange, options }) {
  return (
    <Stack gap={2}>
      <Muted className="text-sm font-medium">{label}</Muted>
      <Inline gap={6}>
        {options.map((option) => (
          <Checkbox
            key={option.value}
            label={option.label}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
        ))}
      </Inline>
    </Stack>
  );
}

// ---------------------------------------------------------------------------
// Step 0: Identity + Contact
// ---------------------------------------------------------------------------

export function IdentityStep({ formData, errors, handleChange, isMajor, userEmail }) {
  return (
    <Stack gap={4}>
      {/* 1. IDENTITE */}
      <Card bordered={false}>
        <SectionHeader icon={User} title="Identite" />
        <CardContent>
          <Grid columns={2} gap={4}>
            <FormField label="Nom" required error={errors.lastName}>
              <Input
                type="text"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
              />
            </FormField>

            <FormField label="Prenom(s)" required error={errors.firstName}>
              <Input
                type="text"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
              />
            </FormField>

            <FormField label="Prenom prefere">
              <Input
                type="text"
                value={formData.preferredName}
                onChange={(e) => handleChange('preferredName', e.target.value)}
                placeholder="Comment voulez-vous etre appele(e) ?"
              />
            </FormField>

            <FormField label="Date de naissance" required error={errors.dateOfBirth}>
              <Input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => handleChange('dateOfBirth', e.target.value)}
              />
            </FormField>

            <FormField label="Lieu de naissance" required error={errors.birthPlace}>
              <Input
                type="text"
                value={formData.birthPlace}
                onChange={(e) => handleChange('birthPlace', e.target.value)}
              />
            </FormField>

            <FormField label="Nationalite" required error={errors.nationality}>
              <SearchableSelect
                fullWidth
                value={formData.nationality}
                onChange={(val) => handleChange('nationality', val)}
                options={[
                  { value: '', label: 'Selectionner' },
                  ...WEST_AFRICAN_COUNTRIES.map(country => ({ value: country, label: country })),
                ]}
              />
            </FormField>

            <FormField label="Genre" required error={errors.gender}>
              <Select
                fullWidth
                value={formData.gender}
                onChange={(val) => handleChange('gender', val)}
                options={[
                  { value: '', label: 'Selectionner' },
                  { value: 'M', label: 'Masculin' },
                  { value: 'F', label: 'Feminin' },
                ]}
              />
            </FormField>

            <FormField label="Age a l'inscription">
              <Input
                type="text"
                value={formData.age ? `${formData.age} ans${isMajor ? ' (majeur)' : ' (mineur)'}` : ''}
                disabled
                placeholder="Sera calcule automatiquement"
              />
            </FormField>
          </Grid>
          <Muted className="mt-2 text-xs">Calcule a partir de votre date de naissance</Muted>
        </CardContent>
      </Card>

      {/* 2. ADRESSE ET CONTACT */}
      <Card bordered={false}>
        <SectionHeader icon={MapPin} title="Adresse et contact" />
        <CardContent>
          <Grid columns={2} gap={4}>
            <FormField label="Adresse de residence" required error={errors.address} className="md:col-span-2">
              <Input
                type="text"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
              />
            </FormField>

            <FormField label="Ville" required error={errors.city}>
              <ChipInput
                dataType="city"
                singleValue
                value={formData.city}
                onChange={(val) => handleChange('city', val)}
                placeholder="Rechercher une ville..."
                metadata={{ country: formData.country }}
              />
            </FormField>

            <FormField label="Pays de residence">
              <ChipInput
                dataType="country"
                singleValue
                value={formData.country}
                onChange={(val) => handleChange('country', val)}
                placeholder="Rechercher un pays..."
              />
            </FormField>

            <FormField label="Numero de telephone" required error={errors.phone}>
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+225 XX XX XX XX XX"
              />
            </FormField>

            <FormField label="Email">
              <Input
                type="email"
                value={userEmail}
                disabled
                className="bg-gray-100 text-gray-500 cursor-not-allowed"
              />
              <Muted className="mt-1 text-xs">Email de connexion Google</Muted>
            </FormField>
          </Grid>
        </CardContent>
      </Card>
    </Stack>
  );
}

// ---------------------------------------------------------------------------
// Step 1: Baccalaureat + Higher Education
// ---------------------------------------------------------------------------

export function EducationStep({ formData, errors, handleChange }) {
  return (
    <Stack gap={4}>
      {/* 3. BACCALAUREAT */}
      <Card bordered={false}>
        <SectionHeader icon={GraduationCap} title="Baccalaureat ou equivalent" />
        <CardContent>
          <Grid columns={2} gap={4}>
            <FormField label="Serie" required error={errors.bacSeries}>
              <Select
                fullWidth
                value={formData.bacSeries}
                onChange={(val) => handleChange('bacSeries', val)}
                options={[
                  { value: '', label: 'Selectionner' },
                  { value: 'A1', label: 'A1' },
                  { value: 'A2', label: 'A2' },
                  { value: 'C', label: 'C' },
                  { value: 'D', label: 'D' },
                  { value: 'E', label: 'E' },
                  { value: 'GENERALE', label: 'Generale' },
                  { value: 'Autre', label: 'Autre' },
                ]}
              />
            </FormField>

            <FormField label="Specialite (si applicable)">
              <Input
                type="text"
                value={formData.bacSpecialty}
                onChange={(e) => handleChange('bacSpecialty', e.target.value)}
              />
            </FormField>

            <FormField label="Numero de table/inscription">
              <Input
                type="text"
                value={formData.bacNumber}
                onChange={(e) => handleChange('bacNumber', e.target.value)}
              />
            </FormField>

            <FormField label="Annee d'obtention" required error={errors.bacYear}>
              <Input
                type="number"
                value={formData.bacYear}
                onChange={(e) => handleChange('bacYear', e.target.value)}
                min="2000"
                max="2030"
              />
            </FormField>

            <FormField label="Nationalite du Bac" required error={errors.bacNationality}>
              <Input
                type="text"
                value={formData.bacNationality}
                onChange={(e) => handleChange('bacNationality', e.target.value)}
                placeholder="Ex: Ivoirienne, Francaise..."
              />
            </FormField>

            <FormField label="Nom du lycee" required error={errors.bacHighSchoolName}>
              <Input
                type="text"
                value={formData.bacHighSchoolName}
                onChange={(e) => handleChange('bacHighSchoolName', e.target.value)}
              />
            </FormField>

            <FormField label="Ville du lycee" required error={errors.bacHighSchoolCity}>
              <ChipInput
                dataType="city"
                singleValue
                value={formData.bacHighSchoolCity}
                onChange={(val) => handleChange('bacHighSchoolCity', val)}
                placeholder="Rechercher une ville..."
                metadata={{ country: formData.bacHighSchoolCountry }}
              />
            </FormField>

            <FormField label="Pays du lycee" required error={errors.bacHighSchoolCountry}>
              <ChipInput
                dataType="country"
                singleValue
                value={formData.bacHighSchoolCountry}
                onChange={(val) => handleChange('bacHighSchoolCountry', val)}
                placeholder="Rechercher un pays..."
              />
            </FormField>
          </Grid>
        </CardContent>
      </Card>

      {/* 4. ETUDES SUPERIEURES */}
      <Card bordered={false}>
        <SectionHeader icon={School} title="Etudes superieures" />
        <CardContent>
          <Stack gap={4}>
            <LocalRadioGroup
              label="Avez-vous suivi des etudes superieures apres le baccalaureat ?"
              value={formData.hasHigherEducation}
              onChange={(value) => handleChange('hasHigherEducation', value)}
              options={[
                { value: 'Oui', label: 'Oui' },
                { value: 'Non', label: 'Non' }
              ]}
            />

            {formData.hasHigherEducation === 'Oui' && (
              <Grid columns={2} gap={4} className="pt-4 border-t border-gray-200">
                <FormField label="Denomination de la formation">
                  <Input
                    type="text"
                    value={formData.higherEducationProgram}
                    onChange={(e) => handleChange('higherEducationProgram', e.target.value)}
                  />
                </FormField>

                <FormField label="Diplome obtenu">
                  <Input
                    type="text"
                    value={formData.higherEducationDiploma}
                    onChange={(e) => handleChange('higherEducationDiploma', e.target.value)}
                  />
                </FormField>

                <FormField label="Nom de l'universite">
                  <Input
                    type="text"
                    value={formData.higherEducationUniversityName}
                    onChange={(e) => handleChange('higherEducationUniversityName', e.target.value)}
                  />
                </FormField>

                <FormField label="Ville">
                  <ChipInput
                    dataType="city"
                    singleValue
                    value={formData.higherEducationUniversityCity}
                    onChange={(val) => handleChange('higherEducationUniversityCity', val)}
                    placeholder="Rechercher une ville..."
                    metadata={{ country: formData.higherEducationUniversityCountry }}
                  />
                </FormField>

                <FormField label="Pays">
                  <ChipInput
                    dataType="country"
                    singleValue
                    value={formData.higherEducationUniversityCountry}
                    onChange={(val) => handleChange('higherEducationUniversityCountry', val)}
                    placeholder="Rechercher un pays..."
                  />
                </FormField>
              </Grid>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

// ---------------------------------------------------------------------------
// Step 2: Health/Preferences + Program
// ---------------------------------------------------------------------------

export function ProjectStep({ formData, errors, handleChange, availableCursus, loadingCursus }) {
  const selectedCursus = availableCursus.find(c => c.name === formData.desiredProgram);

  return (
    <Stack gap={4}>
      {/* 5. SANTE ET PREFERENCES */}
      <Card bordered={false}>
        <SectionHeader icon={Heart} title="Sante et preferences" />
        <CardContent>
          <Grid columns={2} gap={4}>
            <FormField label="Souffrez-vous d'une allergie particuliere ?">
              <Input
                type="text"
                value={formData.allergies}
                onChange={(e) => handleChange('allergies', e.target.value)}
                placeholder="RAS si aucune"
              />
            </FormField>

            <FormField label="Preference pour les activites sportives">
              <SearchableSelect
                fullWidth
                value={formData.sportsPreference}
                onChange={(val) => handleChange('sportsPreference', val)}
                options={[
                  { value: '', label: 'Selectionner' },
                  ...SPORTS.map(sport => ({ value: sport, label: sport })),
                ]}
              />
            </FormField>
          </Grid>
        </CardContent>
      </Card>

      {/* 6. PROGRAMME DESIRE */}
      <Card bordered={false}>
        <SectionHeader icon={Target} title="Programme desire" />
        <CardContent>
          <Stack gap={3}>
            <FormField label="Programme" required error={errors.desiredProgram}>
              <SearchableSelect
                fullWidth
                value={formData.desiredProgram}
                onChange={(val) => handleChange('desiredProgram', val)}
                disabled={loadingCursus}
                options={[
                  { value: '', label: loadingCursus ? 'Chargement...' : 'Selectionner un programme' },
                  ...availableCursus.map((cursus) => ({
                    value: cursus.name,
                    label: `${cursus.name}${cursus.level ? ` — ${cursus.level}` : ''}${cursus.durationMonths ? ` (${cursus.durationMonths} mois)` : cursus.duration ? ` (${cursus.duration})` : ''}`,
                  })),
                ]}
              />
            </FormField>

            {selectedCursus && !selectedCursus.configStatus?.isFullyConfigured && (
              <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
                <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />
                <span>Ce programme est en cours de configuration. Certaines etapes (tests d'admission) pourraient ne pas etre disponibles immediatement.</span>
              </div>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

// ---------------------------------------------------------------------------
// Step 3: Financial + Legal Guardians
// ---------------------------------------------------------------------------

export function GuardiansStep({ formData, errors, handleChange, isMajor }) {
  return (
    <Stack gap={4}>
      {/* 7. REFERENT FINANCIER */}
      <Card bordered={false}>
        <SectionHeader
          icon={CreditCard}
          title="Referent financier"
          description="Optionnel - Remplissez cette section si quelqu'un d'autre finance vos etudes"
        />
        <CardContent>
          <Grid columns={2} gap={4}>
            <FormField label="Prenom" error={errors.financialGuardianFirstName}>
              <Input
                type="text"
                value={formData.financialGuardianFirstName}
                onChange={(e) => handleChange('financialGuardianFirstName', e.target.value)}
              />
            </FormField>

            <FormField label="Nom" error={errors.financialGuardianLastName}>
              <Input
                type="text"
                value={formData.financialGuardianLastName}
                onChange={(e) => handleChange('financialGuardianLastName', e.target.value)}
              />
            </FormField>

            <FormField label="Relation avec l'etudiant(e)" error={errors.financialGuardianRelationship}>
              <Input
                type="text"
                value={formData.financialGuardianRelationship}
                onChange={(e) => handleChange('financialGuardianRelationship', e.target.value)}
                placeholder="Ex: Pere, Mere, Tuteur..."
              />
            </FormField>

            <FormField label="Emploi/Fonction" error={errors.financialGuardianOccupation}>
              <Input
                type="text"
                value={formData.financialGuardianOccupation}
                onChange={(e) => handleChange('financialGuardianOccupation', e.target.value)}
              />
            </FormField>

            <FormField label="Telephone" error={errors.financialGuardianPhone}>
              <Input
                type="tel"
                value={formData.financialGuardianPhone}
                onChange={(e) => handleChange('financialGuardianPhone', e.target.value)}
                placeholder="+225 XX XX XX XX XX"
              />
            </FormField>

            <FormField label="Email" error={errors.financialGuardianEmail}>
              <Input
                type="email"
                value={formData.financialGuardianEmail}
                onChange={(e) => handleChange('financialGuardianEmail', e.target.value)}
              />
            </FormField>
          </Grid>
        </CardContent>
      </Card>

      {/* 8. REFERENT PEDAGOGIQUE (seulement si mineur) */}
      {!isMajor && (
        <Card bordered={false}>
          <SectionHeader
            icon={BookOpen}
            title="Referent pedagogique"
            description="Obligatoire pour les mineurs (moins de 18 ans)"
          />
          <CardContent>
            <Grid columns={2} gap={4}>
              <FormField label="Prenom" required error={errors.legalGuardianFirstName}>
                <Input
                  type="text"
                  value={formData.legalGuardianFirstName}
                  onChange={(e) => handleChange('legalGuardianFirstName', e.target.value)}
                />
              </FormField>

              <FormField label="Nom" required error={errors.legalGuardianLastName}>
                <Input
                  type="text"
                  value={formData.legalGuardianLastName}
                  onChange={(e) => handleChange('legalGuardianLastName', e.target.value)}
                />
              </FormField>

              <FormField label="Relation avec l'etudiant(e)" required error={errors.legalGuardianRelationship}>
                <Input
                  type="text"
                  value={formData.legalGuardianRelationship}
                  onChange={(e) => handleChange('legalGuardianRelationship', e.target.value)}
                  placeholder="Ex: Pere, Mere, Tuteur..."
                />
              </FormField>

              <FormField label="Emploi/Fonction" required error={errors.legalGuardianOccupation}>
                <Input
                  type="text"
                  value={formData.legalGuardianOccupation}
                  onChange={(e) => handleChange('legalGuardianOccupation', e.target.value)}
                />
              </FormField>

              <FormField label="Telephone" required error={errors.legalGuardianPhone}>
                <Input
                  type="tel"
                  value={formData.legalGuardianPhone}
                  onChange={(e) => handleChange('legalGuardianPhone', e.target.value)}
                  placeholder="+225 XX XX XX XX XX"
                />
              </FormField>

              <FormField label="Email" required error={errors.legalGuardianEmail}>
                <Input
                  type="email"
                  value={formData.legalGuardianEmail}
                  onChange={(e) => handleChange('legalGuardianEmail', e.target.value)}
                />
              </FormField>
            </Grid>
          </CardContent>
        </Card>
      )}

      {isMajor && (
        <Alert variant="info">
          Vous etes majeur(e), aucun referent pedagogique n'est requis.
        </Alert>
      )}
    </Stack>
  );
}
