import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList, Plus, Edit2, Trash2, Upload, Download,
  FileText, BarChart3, BookOpen, Clock, Target, CheckCircle
} from 'lucide-react';
import { useURLTab, useURLSearch, useURLFilter } from '../../../hooks/useURLState';
import {
  Page, PageHeader, PageSection,
  Stack, Flex, Inline, Grid, Center,
  ActionBar, Title, Muted,
  Card, CardContent,
  StatsGrid, StatCard,
  FilterBar, FilterSelect,
  DataList,
  Tabs, Tab, TabPanel,
  Alert, Toast,
  ConfirmDialog,
  Button, IconButton,
  Input,
  Badge,
  EmptyState,
  ProgressBar
} from '../../../components/ui';
import { useQuizManagement } from './useQuizManagement';


// ============================================
// Quiz List Component
// ============================================
function QuizList({ quizzes, onEdit, onDelete }) {
  const getStatusVariant = (status) => {
    switch (status) {
      case 'published': return 'success';
      case 'draft': return 'default';
      case 'archived': return 'error';
      default: return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'published': return 'Publie';
      case 'draft': return 'Brouillon';
      case 'archived': return 'Archive';
      default: return status;
    }
  };

  if (quizzes.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Aucun quiz"
        description="Creez votre premier quiz pour commencer"
      />
    );
  }

  return (
    <DataList
      data={quizzes}
      pageSize={10}
      emptyMessage="Aucun quiz"
      emptyIcon={ClipboardList}
      renderItem={(quiz) => (
        <Flex key={quiz._id} align="start" justify="between" className="py-4 px-4">
          <Stack gap={2} className="flex-1">
            <Inline gap={3}>
              <Title>{quiz.name}</Title>
              <Badge variant={getStatusVariant(quiz.status)} dot>
                {getStatusLabel(quiz.status)}
              </Badge>
            </Inline>

            {quiz.description && (
              <Muted className="text-sm">{quiz.description}</Muted>
            )}

            <Inline gap={4}>
              <Inline gap={1}>
                <Clock size={14} strokeWidth={1.5} className="text-gray-400" />
                <Muted>{quiz.duration / 60} min</Muted>
              </Inline>
              <Inline gap={1}>
                <Target size={14} strokeWidth={1.5} className="text-gray-400" />
                <Muted>{quiz.passingScore}%</Muted>
              </Inline>
              <Inline gap={1}>
                <BookOpen size={14} strokeWidth={1.5} className="text-gray-400" />
                <Muted>{quiz.questions?.length || 0} questions</Muted>
              </Inline>
              {quiz.specialty && (
                <Badge variant="info">{quiz.specialty}</Badge>
              )}
            </Inline>
          </Stack>

          <Inline gap={1}>
            <IconButton
              icon={Edit2}
              variant="primary"
              onClick={() => onEdit(quiz)}
              title="Modifier"
            />
            <IconButton
              icon={Trash2}
              variant="danger-ghost"
              onClick={() => onDelete(quiz._id)}
              title="Supprimer"
            />
          </Inline>
        </Flex>
      )}
    />
  );
}

// ============================================
// Question List Component
// ============================================
function QuestionList({ questions, onEdit, onDelete }) {
  const getDifficultyVariant = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'default';
    }
  };

  if (questions.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Aucune question"
        description="Ajoutez votre premiere question"
      />
    );
  }

  return (
    <DataList
      data={questions}
      pageSize={10}
      emptyMessage="Aucune question"
      emptyIcon={BookOpen}
      renderItem={(question) => (
        <Flex key={question._id} align="start" justify="between" className="py-4 px-4">
          <Stack gap={2} className="flex-1">
            <Title>{question.text}</Title>

            <Inline gap={2} wrap>
              {question.choices?.map((choice, idx) => (
                <Badge
                  key={idx}
                  variant={choice.isCorrect ? 'success' : 'default'}
                  size="sm"
                >
                  {String.fromCharCode(65 + idx)}: {choice.text}
                </Badge>
              ))}
            </Inline>

            <Inline gap={3}>
              {question.category && (
                <Badge variant="info">{question.category}</Badge>
              )}
              <Badge variant={getDifficultyVariant(question.difficulty)}>
                {question.difficulty}
              </Badge>
              <Muted>{question.type}</Muted>
            </Inline>
          </Stack>

          <Inline gap={1}>
            <IconButton
              icon={Edit2}
              variant="primary"
              onClick={() => onEdit(question)}
              title="Modifier"
            />
            <IconButton
              icon={Trash2}
              variant="danger-ghost"
              onClick={() => onDelete(question._id)}
              title="Supprimer"
            />
          </Inline>
        </Flex>
      )}
    />
  );
}

// ============================================
// CSV Import/Export Component
// ============================================
function CSVImportExport({ setCsvContent, importPreview, onUpload, onImport, onExport, loading }) {
  return (
    <Stack gap={5}>
      <PageSection bordered>
        <Title className="mb-2">Format CSV</Title>
        <Card className="bg-gray-50">
          <Muted className="font-mono block p-3">
            Question,ChoiceA,ChoiceB,ChoiceC,ChoiceD,Correct,Category,Difficulty,Explanation
          </Muted>
        </Card>
        <Muted className="mt-2 block">
          Correct: A, AB, BCD | Difficulty: easy, medium, hard
        </Muted>
      </PageSection>

      <PageSection bordered>
        <Title className="mb-3">Importer</Title>
        <Card className="p-6">
          <Center className="flex-col gap-3">
            <Upload className="text-gray-300" size={24} strokeWidth={1.5} />
            <input
              type="file"
              accept=".csv"
              onChange={onUpload}
              className="hidden"
              id="csv-upload"
            />
            <Button as="label" variant="secondary" icon={Upload} className="cursor-pointer" htmlFor="csv-upload">
              Selectionner un fichier
            </Button>
          </Center>
        </Card>
      </PageSection>

      {importPreview && (
        <PageSection bordered>
          <Title className="mb-3">Apercu</Title>
          <Card className="overflow-hidden">
            <DataList
              data={importPreview.slice(1)}
              pageSize={5}
              renderItem={(row, idx) => (
                <Flex key={idx} className="py-2 px-4">
                  <Grid columns={4} className="w-full">
                    <Title className="truncate">{row.question}</Title>
                    <Muted>{row.choiceA}</Muted>
                    <Muted>{row.choiceB}</Muted>
                    <Badge variant="success">{row.correct}</Badge>
                  </Grid>
                </Flex>
              )}
            />
          </Card>

          <ActionBar className="mt-4">
            <Button variant="secondary" onClick={() => setCsvContent('')}>
              Annuler
            </Button>
            <Button icon={Upload} loading={loading} onClick={onImport}>
              Importer
            </Button>
          </ActionBar>
        </PageSection>
      )}

      <PageSection>
        <Title className="mb-2">Exporter</Title>
        <Muted className="block mb-3">
          Telecharger les questions au format CSV.
        </Muted>
        <Button variant="secondary" icon={Download} onClick={onExport}>
          Telecharger CSV
        </Button>
      </PageSection>
    </Stack>
  );
}

// ============================================
// Stats View Component
// ============================================
function StatsView({ quizzes }) {
  const publishedCount = quizzes.filter(q => q.status === 'published').length;
  const draftCount = quizzes.filter(q => q.status === 'draft').length;

  return (
    <Stack gap={5}>
      <StatsGrid columns={3}>
        <StatCard
          icon={ClipboardList}
          label="Total"
          value={quizzes.length}
          color="primary"
        />
        <StatCard
          icon={CheckCircle}
          label="Publies"
          value={publishedCount}
          color="green"
        />
        <StatCard
          icon={FileText}
          label="Brouillons"
          value={draftCount}
          color="orange"
        />
      </StatsGrid>

      <PageSection bordered>
        <Title className="mb-4">Quiz par type</Title>
        <Stack gap={3}>
          {['admission', 'technical', 'language', 'other'].map(type => {
            const count = quizzes.filter(q => q.type === type).length;
            const percentage = quizzes.length > 0 ? (count / quizzes.length) * 100 : 0;

            return (
              <Stack key={type} gap={1}>
                <Flex justify="between">
                  <Muted className="capitalize">{type}</Muted>
                  <Muted>{count}</Muted>
                </Flex>
                <ProgressBar value={percentage} color="primary" />
              </Stack>
            );
          })}
        </Stack>
      </PageSection>

      <PageSection>
        <Inline gap={2}>
          <BarChart3 className="text-gray-400 flex-shrink-0" size={14} strokeWidth={1.5} />
          <Muted>
            Statistiques de resultats disponibles apres les premiers tests.
          </Muted>
        </Inline>
      </PageSection>
    </Stack>
  );
}

// ============================================
// Main QuizzesDataset Component
// ============================================
export default function QuizzesDataset() {
  const navigate = useNavigate();

  // URL-synced state (stays in component)
  const [activeTab, setActiveTab] = useURLTab('quizzes');
  const [qSearch, setQSearch] = useURLSearch('qs');
  const [qCategory, setQCategory] = useURLFilter('category', '');
  const [qDifficulty, setQDifficulty] = useURLFilter('difficulty', '');
  const [qType, setQType] = useURLFilter('qtype', '');

  // Build questionFilters object for API calls
  const questionFilters = { search: qSearch, category: qCategory, difficulty: qDifficulty, type: qType };

  // All business logic delegated to custom hook
  const {
    // Data
    quizzes, questions, loading, error, setError,
    // Toast & Confirm
    toastProps, dialogProps,
    // CSV state
    csvContent, setCsvContent, importPreview,
    // Quiz actions
    deleteQuiz,
    // Question actions
    loadQuestions, deleteQuestion,
    // CSV actions
    handleCSVUpload, importCSV, exportCSV
  } = useQuizManagement({ questionFilters });

  const getHeaderActions = () => {
    if (activeTab === 'quizzes') {
      return (
        <Button icon={Plus} onClick={() => navigate('/quiz-management/quizzes/new')}>
          Nouveau Quiz
        </Button>
      );
    }
    if (activeTab === 'questions') {
      return (
        <Inline gap={2}>
          <Button variant="secondary" icon={Upload} onClick={() => setActiveTab('import')}>
            Importer
          </Button>
          <Button icon={Plus} onClick={() => navigate('/quiz-management/questions/new')}>
            Nouvelle Question
          </Button>
        </Inline>
      );
    }
    return null;
  };

  return (
    <Page>
      <PageHeader
        title="Gestion des QCM"
        subtitle="Administration des quiz et questions pour les tests d'admission"
        actions={getHeaderActions()}
      />

      {error && (
        <Alert variant="error" dismissible onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />

      <Card>
        <CardContent>
          <Tabs value={activeTab} onChange={setActiveTab}>
            <Tab value="quizzes" icon={ClipboardList} count={quizzes.length}>
              Quiz
            </Tab>
            <Tab value="questions" icon={BookOpen} count={questions.length}>
              Questions
            </Tab>
            <Tab value="import" icon={Upload}>
              Import/Export
            </Tab>
            <Tab value="stats" icon={BarChart3}>
              Stats
            </Tab>
          </Tabs>

          <TabPanel value="quizzes" activeValue={activeTab}>
            <QuizList
              quizzes={quizzes}
              onEdit={(quiz) => navigate(`/quiz-management/quizzes/${quiz._id}/edit`)}
              onDelete={deleteQuiz}
            />
          </TabPanel>

          <TabPanel value="questions" activeValue={activeTab}>
            <Stack gap={4}>
              <FilterBar
                search={qSearch}
                onSearchChange={setQSearch}
                searchPlaceholder="Rechercher..."
                actions={
                  <Inline gap={2}>
                    <Button variant="secondary" icon={Download} onClick={exportCSV}>
                      Exporter
                    </Button>
                    <Button icon={BookOpen} onClick={loadQuestions}>
                      Appliquer
                    </Button>
                  </Inline>
                }
              >
                <Input
                  value={qCategory}
                  onChange={(e) => setQCategory(e.target.value)}
                  placeholder="Categorie"
                  className="w-40"
                />
                <FilterSelect
                  value={qDifficulty}
                  onChange={setQDifficulty}
                  placeholder="Difficulte"
                  options={[
                    { value: 'easy', label: 'Facile' },
                    { value: 'medium', label: 'Moyen' },
                    { value: 'hard', label: 'Difficile' }
                  ]}
                />
                <FilterSelect
                  value={qType}
                  onChange={setQType}
                  placeholder="Type"
                  options={[
                    { value: 'single-choice', label: 'Choix unique' },
                    { value: 'multiple-choice', label: 'Choix multiples' },
                    { value: 'true-false', label: 'Vrai/Faux' }
                  ]}
                />
              </FilterBar>
              <QuestionList
                questions={questions}
                onEdit={(question) => navigate(`/quiz-management/questions/${question._id}/edit`)}
                onDelete={deleteQuestion}
              />
            </Stack>
          </TabPanel>

          <TabPanel value="import" activeValue={activeTab}>
            <CSVImportExport
              csvContent={csvContent}
              setCsvContent={setCsvContent}
              importPreview={importPreview}
              onUpload={handleCSVUpload}
              onImport={importCSV}
              onExport={exportCSV}
              loading={loading}
            />
          </TabPanel>

          <TabPanel value="stats" activeValue={activeTab}>
            <StatsView quizzes={quizzes} />
          </TabPanel>
        </CardContent>
      </Card>
    </Page>
  );
}
