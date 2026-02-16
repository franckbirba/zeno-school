import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { apiUrl } from '../../../config/api';
import {
  Stack,
  Flex,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  ContentGrid,
  FormField,
  Input,
  SearchableSelect,
  Textarea,
  Button,
  IconButton,
  Badge,
  Alert,
  ActionBar,
  EmptyState,
  LoadingState,
  Title,
  Description,
  Muted,
  Text,
} from '../../../components/ui';
import {
  ClipboardCheck,
  ChevronDown,
  ChevronRight,
  Upload,
  Download,
  Copy,
  RefreshCw,
  Save,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import {
  ENROLLMENT_STEP_ORDER,
  STEP_LABELS,
  STEP_DESCRIPTIONS,
  REQUIRED_OPTIONS,
} from './constants';

export default function InscriptionsTab() {
  const { token } = useAuthStore();
  const [cursusList, setCursusList] = useState([]);
  const [selectedCursusId, setSelectedCursusId] = useState('');
  const [config, setConfig] = useState(null);
  const [isCustom, setIsCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [expandedSteps, setExpandedSteps] = useState([]);

  useEffect(() => {
    loadCursus();
  }, []);

  useEffect(() => {
    if (selectedCursusId) {
      loadConfig(selectedCursusId);
    }
  }, [selectedCursusId]);

  const loadCursus = async () => {
    try {
      const res = await fetch(apiUrl('api/cursus'), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      setCursusList(data);
      if (data.length > 0 && !selectedCursusId) {
        setSelectedCursusId(data[0]._id);
      }
    } catch (err) {
      console.error('Error loading cursus:', err);
    }
  };

  const loadConfig = async (cursusId) => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl(`api/cursus/${cursusId}/enrollment-config`), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const result = await res.json();
      setConfig(result.data.config);
      setIsCustom(result.data.isCustom);
      setJsonInput(JSON.stringify(result.data.config, null, 2));
    } catch (err) {
      console.error('Error loading config:', err);
    } finally {
      setLoading(false);
    }
  };

  const saveConfig = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const res = await fetch(apiUrl(`api/cursus/${selectedCursusId}/enrollment-config`), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config }),
      });
      if (res.ok) {
        setIsCustom(true);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error saving config:', err);
    } finally {
      setSaving(false);
    }
  };

  const importJson = () => {
    setJsonError('');
    try {
      const parsed = JSON.parse(jsonInput);
      if (!parsed.steps || !parsed.version) {
        setJsonError('Le JSON doit contenir les cles "version" et "steps"');
        return;
      }
      setConfig(parsed);
      setShowJson(false);
    } catch {
      setJsonError('JSON invalide');
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const cursusItem = cursusList.find(c => c._id === selectedCursusId);
    a.href = url;
    a.download = `enrollment-config-${cursusItem?.name?.toLowerCase().replace(/\s+/g, '-') || 'config'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleStep = (stepKey) => {
    setExpandedSteps(prev =>
      prev.includes(stepKey) ? prev.filter(s => s !== stepKey) : [...prev, stepKey]
    );
  };

  const updateStepRequired = (stepKey, value) => {
    setConfig(prev => ({
      ...prev,
      steps: {
        ...prev.steps,
        [stepKey]: {
          ...prev.steps[stepKey],
          required: value,
          ...(value === false ? { skipReason: prev.steps[stepKey]?.skipReason || '' } : {}),
        },
      },
    }));
  };

  const updateStepField = (stepKey, field, value) => {
    setConfig(prev => ({
      ...prev,
      steps: {
        ...prev.steps,
        [stepKey]: {
          ...prev.steps[stepKey],
          [field]: value,
        },
      },
    }));
  };

  const updatePaymentField = (field, value) => {
    setConfig(prev => ({
      ...prev,
      payment: {
        ...(prev.payment || {}),
        [field]: value,
      },
    }));
  };

  const updateAuthField = (field, value) => {
    setConfig(prev => ({
      ...prev,
      auth: {
        ...(prev.auth || {}),
        [field]: value,
      },
    }));
  };

  return (
    <Stack gap={6}>
      {saveSuccess && (
        <Alert variant="success">Configuration d'inscription enregistree !</Alert>
      )}

      <Card>
        <CardHeader>
          <Flex gap={2}>
            <ClipboardCheck size={14} className="text-emerald-600" />
            <Stack gap={0}>
              <CardTitle>Pipeline d'inscription par cursus</CardTitle>
              <CardDescription>Configurer les etapes d'inscription pour chaque cursus</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Flex gap={3}>
            <SearchableSelect
              fullWidth
              value={selectedCursusId}
              onChange={(val) => setSelectedCursusId(val)}
              options={cursusList.map(c => ({
                value: c._id,
                label: `${c.name} (${c.level})`,
              }))}
              placeholder="Selectionner un cursus"
              searchPlaceholder="Rechercher un cursus..."
              className="flex-1"
            />
            {isCustom && <Badge variant="warning">Personnalise</Badge>}
            {!isCustom && config && <Badge variant="default">Par defaut</Badge>}
          </Flex>
        </CardContent>
      </Card>

      {loading && <LoadingState size="sm" message="Chargement..." />}

      {config && !loading && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Etapes du pipeline</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={2}>
                {ENROLLMENT_STEP_ORDER.map((stepKey, idx) => {
                  const stepConfig = config.steps?.[stepKey] || {};
                  const isExpanded = expandedSteps.includes(stepKey);
                  const reqValue = stepConfig.required;
                  const reqLabel = reqValue === 'if_minor' ? 'Si mineur' : reqValue === false ? 'Desactive' : 'Obligatoire';
                  const reqVariant = reqValue === false ? 'default' : reqValue === 'if_minor' ? 'warning' : 'success';

                  return (
                    <Card key={stepKey} bordered>
                      <Flex
                        justify="between"
                        className="p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => toggleStep(stepKey)}
                      >
                        <Flex gap={2}>
                          <Badge variant="default">{idx + 1}</Badge>
                          <Title>{STEP_LABELS[stepKey]}</Title>
                        </Flex>
                        <Flex gap={2}>
                          <Badge variant={reqVariant}>{reqLabel}</Badge>
                          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </Flex>
                      </Flex>

                      {isExpanded && (
                        <CardContent className="border-t border-gray-100">
                          <Stack gap={3}>
                            <Description>{STEP_DESCRIPTIONS[stepKey]}</Description>

                            <FormField label="Condition">
                              <Flex gap={2}>
                                {REQUIRED_OPTIONS.filter(opt => {
                                  if (stepKey === 'final_validation' || stepKey === 'personal_info') return opt.value === true;
                                  if (stepKey !== 'legal_guardian') return opt.value !== 'if_minor';
                                  return true;
                                }).map(opt => (
                                  <Button
                                    key={String(opt.value)}
                                    variant={String(reqValue) === String(opt.value) ? 'primary-solid' : 'secondary'}
                                    size="sm"
                                    onClick={() => updateStepRequired(stepKey, opt.value)}
                                  >
                                    {opt.label}
                                  </Button>
                                ))}
                              </Flex>
                            </FormField>

                            {reqValue === false && (
                              <FormField label="Raison du skip">
                                <Input
                                  type="text"
                                  value={stepConfig.skipReason || ''}
                                  onChange={(e) => updateStepField(stepKey, 'skipReason', e.target.value)}
                                  placeholder="Ex: Programme boursier - pas de frais"
                                />
                              </FormField>
                            )}

                            {stepKey === 'documents' && (
                              <FormField label="Documents requis">
                                <Flex wrap gap={1}>
                                  {['id_card', 'birth_certificate', 'photo', 'diploma', 'transcript', 'medical_certificate', 'motivation_letter', 'cv'].map(doc => {
                                    const isRequired = stepConfig.requiredDocs?.includes(doc);
                                    const isOptional = stepConfig.optionalDocs?.includes(doc);
                                    return (
                                      <Button
                                        key={doc}
                                        variant={isRequired ? 'primary' : isOptional ? 'secondary' : 'ghost'}
                                        size="sm"
                                        onClick={() => {
                                          const reqDocs = [...(stepConfig.requiredDocs || [])];
                                          const optDocs = [...(stepConfig.optionalDocs || [])];
                                          if (isRequired) {
                                            updateStepField(stepKey, 'requiredDocs', reqDocs.filter(d => d !== doc));
                                            updateStepField(stepKey, 'optionalDocs', [...optDocs, doc]);
                                          } else if (isOptional) {
                                            updateStepField(stepKey, 'optionalDocs', optDocs.filter(d => d !== doc));
                                          } else {
                                            updateStepField(stepKey, 'requiredDocs', [...reqDocs, doc]);
                                          }
                                        }}
                                      >
                                        {doc.replace(/_/g, ' ')}
                                        {isRequired && ' +'}
                                        {isOptional && ' ~'}
                                      </Button>
                                    );
                                  })}
                                </Flex>
                                <Muted>Cliquer pour alterner : requis (+) - optionnel (~) - desactive</Muted>
                              </FormField>
                            )}

                            {stepKey === 'first_payment' && reqValue !== false && (
                              <ContentGrid columns={2}>
                                <FormField label="Montant (FCFA)">
                                  <Input
                                    type="number"
                                    value={stepConfig.amount || ''}
                                    onChange={(e) => updateStepField(stepKey, 'amount', parseInt(e.target.value) || 0)}
                                  />
                                </FormField>
                                <FormField label="Delai (jours)">
                                  <Input
                                    type="number"
                                    value={stepConfig.deadline_days || ''}
                                    onChange={(e) => updateStepField(stepKey, 'deadline_days', parseInt(e.target.value) || 0)}
                                  />
                                </FormField>
                              </ContentGrid>
                            )}

                            {stepKey === 'contract' && reqValue !== false && (
                              <FormField label="Signataires">
                                <Flex wrap gap={1}>
                                  {['student', 'legal_guardian', 'financial_guardian', 'director'].map(signer => {
                                    const isActive = stepConfig.signers?.includes(signer);
                                    return (
                                      <Button
                                        key={signer}
                                        variant={isActive ? 'primary' : 'ghost'}
                                        size="sm"
                                        onClick={() => {
                                          const signers = [...(stepConfig.signers || [])];
                                          if (isActive) {
                                            updateStepField(stepKey, 'signers', signers.filter(s => s !== signer));
                                          } else {
                                            updateStepField(stepKey, 'signers', [...signers, signer]);
                                          }
                                        }}
                                      >
                                        {signer.replace(/_/g, ' ')}
                                      </Button>
                                    );
                                  })}
                                </Flex>
                              </FormField>
                            )}
                          </Stack>
                        </CardContent>
                      )}
                    </Card>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Paiement et Scolarite</CardTitle>
            </CardHeader>
            <CardContent>
              {config.payment ? (
                <Stack gap={3}>
                  <ContentGrid columns={2}>
                    <FormField label="Frais de scolarite total (FCFA)">
                      <Input
                        type="number"
                        value={config.payment.tuitionTotal || ''}
                        onChange={(e) => updatePaymentField('tuitionTotal', parseInt(e.target.value) || 0)}
                      />
                    </FormField>
                    <FormField label="Nombre de tranches">
                      <Input
                        type="number"
                        value={config.payment.schedule?.length || 0}
                        readOnly
                        className="bg-gray-50"
                      />
                    </FormField>
                  </ContentGrid>
                  {config.payment.schedule && (
                    <FormField label="Echeancier">
                      <Stack gap={1}>
                        {config.payment.schedule.map((installment, idx) => (
                          <Flex key={idx} gap={2}>
                            <Badge variant="default">{idx + 1}</Badge>
                            <Text className="flex-1 text-sm">{installment.label}</Text>
                            <Muted>{installment.percentage}%</Muted>
                            <Muted>J+{installment.deadline_offset_days}</Muted>
                          </Flex>
                        ))}
                      </Stack>
                    </FormField>
                  )}
                </Stack>
              ) : (
                <EmptyState
                  title="Pas de paiement configure"
                  description="Ce cursus est finance par un partenaire"
                  action={() => setConfig(prev => ({
                    ...prev,
                    payment: {
                      tuitionTotal: 0,
                      currency: 'FCFA',
                      schedule: [
                        { label: 'Inscription', percentage: 100, deadline_offset_days: 0 },
                      ],
                    },
                  }))}
                  actionLabel="+ Ajouter une config de paiement"
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Authentification etudiants</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={3}>
                <FormField label="Provider principal">
                  <Flex gap={2}>
                    {['microsoft', 'google'].map(provider => (
                      <Button
                        key={provider}
                        variant={config.auth?.primaryProvider === provider ? 'primary-solid' : 'secondary'}
                        size="sm"
                        onClick={() => updateAuthField('primaryProvider', provider)}
                      >
                        {provider === 'microsoft' ? 'Microsoft' : 'Google'}
                      </Button>
                    ))}
                  </Flex>
                </FormField>
                <Flex gap={2}>
                  <IconButton
                    icon={config.auth?.disableGoogleOnMicrosoftLink ? ToggleRight : ToggleLeft}
                    variant="ghost"
                    onClick={() => updateAuthField('disableGoogleOnMicrosoftLink', !config.auth?.disableGoogleOnMicrosoftLink)}
                    className={config.auth?.disableGoogleOnMicrosoftLink ? 'text-primary-600' : 'text-gray-400'}
                  />
                  <Stack gap={0}>
                    <Title>Desactiver Gmail apres liaison Microsoft</Title>
                    <Muted>Quand un compte Microsoft est lie, l'acces Gmail est coupe</Muted>
                  </Stack>
                </Flex>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Flex justify="between">
                <CardTitle>Import / Export JSON</CardTitle>
                <Flex gap={3}>
                  <Button variant="ghost" icon={Download} size="sm" onClick={exportJson}>
                    Exporter
                  </Button>
                  <Button variant="ghost" icon={Upload} size="sm" onClick={() => setShowJson(!showJson)}>
                    {showJson ? 'Masquer' : 'Importer'}
                  </Button>
                  <Button
                    variant="ghost"
                    icon={Copy}
                    size="sm"
                    onClick={() => navigator.clipboard.writeText(JSON.stringify(config, null, 2))}
                  >
                    Copier
                  </Button>
                </Flex>
              </Flex>
            </CardHeader>

            {showJson && (
              <CardContent>
                <Stack gap={2}>
                  <Textarea
                    value={jsonInput}
                    onChange={(e) => {
                      setJsonInput(e.target.value);
                      setJsonError('');
                    }}
                    rows={10}
                    className="font-mono text-xs"
                  />
                  {jsonError && (
                    <Alert variant="error" icon={AlertCircle}>
                      {jsonError}
                    </Alert>
                  )}
                  <Button variant="primary" size="sm" onClick={importJson}>
                    Appliquer le JSON
                  </Button>
                </Stack>
              </CardContent>
            )}
          </Card>

          <ActionBar align="right">
            <Button variant="ghost" icon={RefreshCw} onClick={() => loadConfig(selectedCursusId)}>
              Reinitialiser
            </Button>
            <Button variant="primary" icon={Save} loading={saving} onClick={saveConfig}>
              Enregistrer la configuration
            </Button>
          </ActionBar>
        </>
      )}
    </Stack>
  );
}
