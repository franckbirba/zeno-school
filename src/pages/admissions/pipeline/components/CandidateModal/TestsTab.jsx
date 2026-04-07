import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../../../store/authStore';
import { apiUrl } from '../../../../../config/api';
import {
  LoadingSpinner,
  Modal,
  Stack,
  Flex,
  Inline,
  Button,
  Badge,
  Grid,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
  Card,
  Toast,
  useToast,
} from '../../../../../components/ui';
import {
  Code,
  AlertCircle,
  Eye,
} from 'lucide-react';

function TestsTab({ candidate, onInviteToInterview }) {
  const { token } = useAuthStore();
  const { toastProps, showToast } = useToast();
  const [testResults, setTestResults] = useState([]);
  const [loadingTests, setLoadingTests] = useState(true);
  const [selectedResult, setSelectedResult] = useState(null);
  const [detailedResult, setDetailedResult] = useState(null);
  const [showInviteModal, setShowInviteModal] = useState(false);

  useEffect(() => {
    fetchTestResults();
  }, [candidate]);

  const fetchTestResults = async () => {
    try {
      setLoadingTests(true);
      const candidateIdParam = candidate._id || candidate.id;
      const response = await fetch(apiUrl(`api/tests/results?candidateId=${candidateIdParam}`), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setTestResults(data);
    } catch (error) {
      console.error('Error fetching test results:', error);
    } finally {
      setLoadingTests(false);
    }
  };

  const handleViewDetails = async (result) => {
    try {
      const response = await fetch(apiUrl(`api/tests/results/${result._id}`), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setDetailedResult(data);
      setSelectedResult(result);
    } catch (error) {
      console.error('Error fetching detailed result:', error);
      showToast('Erreur lors du chargement des details du test', 'error');
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-emerald-600 bg-emerald-500/10';
    if (score >= 75) return 'text-blue-600 bg-blue-500/10';
    if (score >= 60) return 'text-amber-600 bg-amber-500/10';
    return 'text-red-600 bg-red-500/10';
  };

  const getGradeLetter = (score) => {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };

  return (
    <Stack gap={6}>
      {loadingTests ? (
        <Stack gap={3} className="text-center py-8 text-gray-500">
          <LoadingSpinner className="mx-auto" />
          <Text variant="body" muted>Chargement des resultats...</Text>
        </Stack>
      ) : testResults.length === 0 ? (
        <Stack gap={2} className="text-center py-8 text-gray-500">
          <Code size={24} strokeWidth={1.5} className="mx-auto text-gray-300" />
          <Small>Aucun test passe</Small>
        </Stack>
      ) : (
        <Stack gap={2}>
          {testResults.map((result) => (
            <Card key={result._id} hover className="py-4 border-b border-gray-100">
              <Flex align="start" justify="between">
                <Stack gap={3} className="flex-1">
                  <Inline gap={3}>
                    <Badge variant="primary">
                      {result.quiz?.name || 'Test'}
                    </Badge>
                    <Badge variant={result.passed ? 'success' : 'error'}>
                      {result.passed ? 'Reussi' : 'Echoue'}
                    </Badge>
                    {result.flagged && (
                      <Badge variant="warning">
                        Signale
                      </Badge>
                    )}
                  </Inline>

                  <Grid columns={4} gap={4}>
                    <Stack gap={1}>
                      <Small muted>Score</Small>
                      <Text variant="stat" className={getScoreColor(result.score).split(' ')[0]}>
                        {result.score}%
                      </Text>
                      <Caption>Note: {getGradeLetter(result.score)}</Caption>
                    </Stack>
                    <Stack gap={1}>
                      <Small muted>Bonnes reponses</Small>
                      <Strong className="text-lg">
                        {result.correctAnswers || 0}/{result.totalQuestions || 0}
                      </Strong>
                      {result.totalQuestions === 0 && (
                        <Small className="text-orange-600">Aucune reponse</Small>
                      )}
                    </Stack>
                    <Stack gap={1}>
                      <Small muted>Temps passe</Small>
                      <Strong className="text-lg">
                        {Math.floor(result.timeSpent / 60)}min {result.timeSpent % 60}s
                      </Strong>
                    </Stack>
                    <Stack gap={1}>
                      <Small muted>Date</Small>
                      <Text variant="value">
                        {new Date(result.completedAt).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </Text>
                      <Caption>
                        {new Date(result.completedAt).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Caption>
                    </Stack>
                  </Grid>

                  {result.categoryBreakdown && result.categoryBreakdown.length > 0 && (
                    <Stack gap={2}>
                      <Small muted>Performance par categorie</Small>
                      <Inline gap={2} wrap>
                        {result.categoryBreakdown.map((cat) => (
                          <Card key={cat.category} className="bg-gray-50 px-3 py-1.5 rounded-lg">
                            <Small className="font-medium">{cat.category}</Small>
                            <Strong className="text-sm block">
                              {cat.correct}/{cat.total} ({cat.percentage}%)
                            </Strong>
                          </Card>
                        ))}
                      </Inline>
                    </Stack>
                  )}

                  {result.suspiciousActivityCount > 0 && (
                    <Inline gap={2} className="text-xs text-orange-700 bg-orange-50 px-3 py-2 rounded">
                      <AlertCircle size={18} />
                      <Text variant="small" className="text-orange-700">{result.suspiciousActivityCount} activite(s) suspecte(s) detectee(s)</Text>
                    </Inline>
                  )}
                </Stack>

                <Button
                  variant="ghost"
                  size="sm"
                  icon={Eye}
                  onClick={() => handleViewDetails(result)}
                >
                  Voir details
                </Button>
              </Flex>
            </Card>
          ))}
        </Stack>
      )}

      {/* Modal details du test */}
      {selectedResult && detailedResult && (
        <Modal
          isOpen={true}
          onClose={() => { setSelectedResult(null); setDetailedResult(null); }}
          size="xl"
          title={detailedResult.quiz?.name}
          subtitle={`${candidate.firstName} ${candidate.lastName} - ${new Date(detailedResult.completedAt).toLocaleDateString('fr-FR')}`}
        >
          <Stack gap={5}>
            {/* Resume global */}
            <Card className="py-4 border-b border-gray-100">
              <Grid columns={4} gap={6}>
                <Stack gap={2} className="text-center">
                  <Text variant="body" muted>Score final</Text>
                  <Text variant="stat" className={`text-4xl ${getScoreColor(detailedResult.score).split(' ')[0]}`}>
                    {detailedResult.score}%
                  </Text>
                  <Text variant="body" muted>Note: {getGradeLetter(detailedResult.score)}</Text>
                </Stack>
                <Stack gap={2} className="text-center">
                  <Text variant="body" muted>Reussite</Text>
                  <Text variant="stat" className={detailedResult.passed ? 'text-emerald-600' : 'text-red-600'}>
                    {detailedResult.passed ? 'Reussi' : 'Echoue'}
                  </Text>
                </Stack>
                <Stack gap={2} className="text-center">
                  <Text variant="body" muted>Bonnes reponses</Text>
                  <Text variant="stat">
                    {detailedResult.correctAnswers}/{detailedResult.totalQuestions}
                  </Text>
                </Stack>
                <Stack gap={2} className="text-center">
                  <Text variant="body" muted>Temps</Text>
                  <Text variant="stat">
                    {Math.floor(detailedResult.timeSpent / 60)}min
                  </Text>
                </Stack>
              </Grid>
            </Card>

            {/* Liste des questions et reponses */}
            {detailedResult.answers && detailedResult.answers.length > 0 && (
              <Stack gap={4}>
                <Heading level={3}>Reponses detaillees</Heading>
                <Stack gap={4}>
                  {detailedResult.answers.map((answer, index) => (
                    <Card key={index} className={`border rounded-lg p-4 ${
                      answer.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                    }`}>
                      <Flex justify="between" align="start" className="mb-2">
                        <Strong>Question {index + 1}</Strong>
                        <Badge variant={answer.isCorrect ? 'success' : 'error'}>
                          {answer.isCorrect ? 'Correct' : 'Incorrect'} ({answer.points} pts)
                        </Badge>
                      </Flex>
                      {answer.question?.text && (
                        <Text variant="body" as="p" className="mb-3">{answer.question.text}</Text>
                      )}
                      <Stack gap={2}>
                        {answer.question?.choices?.map((choice) => {
                          const isSelected = answer.selectedChoices?.includes(choice._id.toString());
                          const isCorrect = choice.isCorrect;
                          return (
                            <Card key={choice._id} className={`px-3 py-2 rounded-lg text-sm ${
                              isSelected && isCorrect ? 'bg-green-100 border border-green-300' :
                              isSelected && !isCorrect ? 'bg-red-100 border border-red-300' :
                              !isSelected && isCorrect ? 'bg-blue-50 border border-blue-200' :
                              'bg-white border border-gray-200'
                            }`}>
                              <Strong>
                                {isSelected && '-> '}
                                {isCorrect && !isSelected && 'V '}
                                {choice.text}
                              </Strong>
                            </Card>
                          );
                        })}
                      </Stack>
                    </Card>
                  ))}
                </Stack>
              </Stack>
            )}
          </Stack>
        </Modal>
      )}

      <Toast {...toastProps} />
    </Stack>
  );
}

export default TestsTab;
