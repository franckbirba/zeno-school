import Question from '../models/Question.js';

/**
 * Parse CSV content and convert to question objects
 * Expected CSV format:
 * Question,ChoiceA,ChoiceB,ChoiceC,ChoiceD,Correct,Category,Difficulty,Explanation
 */
export function parseCSV(csvContent) {
  const lines = csvContent.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());

  const questions = [];
  const errors = [];

  for (let i = 1; i < lines.length; i++) {
    try {
      const values = parseCSVLine(lines[i]);

      if (values.length < 6) {
        errors.push({ line: i + 1, error: 'Insufficient columns' });
        continue;
      }

      const question = {
        text: values[0],
        type: 'single-choice',
        category: values[6] || 'uncategorized',
        difficulty: (values[7] || 'medium').toLowerCase(),
        explanation: values[8] || '',
        choices: [],
      };

      // Parse choices (A, B, C, D)
      const choiceLabels = ['A', 'B', 'C', 'D'];
      for (let j = 0; j < 4; j++) {
        if (values[j + 1] && values[j + 1].trim()) {
          question.choices.push({
            text: values[j + 1].trim(),
            isCorrect: values[5].toUpperCase().includes(choiceLabels[j]),
          });
        }
      }

      if (question.choices.length < 2) {
        errors.push({ line: i + 1, error: 'At least 2 choices required' });
        continue;
      }

      const hasCorrect = question.choices.some(c => c.isCorrect);
      if (!hasCorrect) {
        errors.push({ line: i + 1, error: 'No correct answer specified' });
        continue;
      }

      questions.push(question);
    } catch (error) {
      errors.push({ line: i + 1, error: error.message });
    }
  }

  return { questions, errors };
}

/**
 * Parse a single CSV line, handling quoted values
 */
function parseCSVLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  values.push(current.trim());
  return values;
}

/**
 * Import questions from CSV file
 */
export async function importQuestionsFromCSV(csvContent, userId) {
  const { questions, errors } = parseCSV(csvContent);

  if (errors.length > 0) {
    return {
      success: false,
      errors,
      imported: 0,
    };
  }

  const createdQuestions = await Question.insertMany(
    questions.map(q => ({
      ...q,
      createdBy: userId,
    }))
  );

  return {
    success: true,
    imported: createdQuestions.length,
    questions: createdQuestions,
  };
}

/**
 * Export questions to CSV format
 */
export function exportQuestionsToCSV(questions) {
  const headers = 'Question,ChoiceA,ChoiceB,ChoiceC,ChoiceD,Correct,Category,Difficulty,Explanation\n';

  const rows = questions.map(q => {
    const choices = q.choices || [];
    const correctLetters = choices
      .map((c, i) => c.isCorrect ? String.fromCharCode(65 + i) : null)
      .filter(l => l)
      .join('');

    const values = [
      escapeCSV(q.text),
      escapeCSV(choices[0]?.text || ''),
      escapeCSV(choices[1]?.text || ''),
      escapeCSV(choices[2]?.text || ''),
      escapeCSV(choices[3]?.text || ''),
      correctLetters,
      q.category || '',
      q.difficulty || 'medium',
      escapeCSV(q.explanation || ''),
    ];

    return values.join(',');
  });

  return headers + rows.join('\n');
}

/**
 * Escape CSV values (add quotes if contains comma or newline)
 */
function escapeCSV(value) {
  if (!value) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('\n') || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Validate imported questions
 */
export function validateQuestions(questions) {
  const errors = [];

  questions.forEach((q, index) => {
    if (!q.text || q.text.trim().length === 0) {
      errors.push({ index, field: 'text', error: 'Question text is required' });
    }

    if (!q.choices || q.choices.length < 2) {
      errors.push({ index, field: 'choices', error: 'At least 2 choices required' });
    }

    const hasCorrect = q.choices?.some(c => c.isCorrect);
    if (!hasCorrect) {
      errors.push({ index, field: 'choices', error: 'No correct answer specified' });
    }

    if (q.type === 'single-choice') {
      const correctCount = q.choices?.filter(c => c.isCorrect).length;
      if (correctCount > 1) {
        errors.push({ index, field: 'choices', error: 'Single-choice can have only one correct answer' });
      }
    }
  });

  return errors;
}

export default {
  parseCSV,
  importQuestionsFromCSV,
  exportQuestionsToCSV,
  validateQuestions,
};
