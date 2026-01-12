# Formbricks Integration Guide

## Overview

Formbricks is integrated as the form/survey platform for the Epitech School Management System. Forms are embedded directly in the application for a seamless user experience.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│ Formbricks Admin (localhost:3002)                       │
│ - Create & manage surveys                               │
│ - Configure questions                                    │
│ - Get API keys & Survey IDs                            │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ Epitech Dashboard (Settings → Integrations)            │
│ - Configure Formbricks credentials                      │
│ - Map surveys to use cases                             │
│ - Test connection                                       │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ Epitech App (Admissions, Student Portal, etc.)         │
│ - Display embedded forms                                │
│ - Track submissions                                      │
│ - Show completion status                                │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ Dashboard Analytics                                      │
│ - View all responses                                     │
│ - Generate reports                                       │
│ - Sync to admission pipeline                           │
└─────────────────────────────────────────────────────────┘
```

## Setup

### 1. Configure Formbricks (Admin Only)

Access Formbricks at `http://localhost:3002`:

1. Create an account
2. Create a new survey (e.g., "Candidature Epitech")
3. Add questions matching your admission form
4. Get the **Environment ID** (Settings → API Keys)
5. Generate an **API Key** (Settings → API Keys)
6. Copy the **Survey ID** from the survey page

### 2. Configure in Epitech App

Go to **Settings → Integrations → Formbricks**:

```
Base URL: http://localhost:3002
API Key: [your-api-key]
Environment ID: [your-environment-id]

Survey IDs:
  - Admission: [admission-survey-id]
  - Satisfaction: [satisfaction-survey-id]
  - Feedback: [feedback-survey-id]
```

Click **Save & Test Connection**.

### 3. Use in Application

#### Display a Form

```jsx
import FormbricksForm from '../components/FormbricksForm';
import { useIntegrationsStore } from '../store/integrationsStore';

function AdmissionPage() {
  const { formbricks } = useIntegrationsStore();

  return (
    <FormbricksForm
      surveyId={formbricks.surveyIds.admission}
      userId="candidate_123"
      attributes={{
        source: 'website',
        campaign: 'rentree_2024',
      }}
      onComplete={(response) => {
        console.log('Form completed:', response);
        // Sync to admissions pipeline
      }}
    />
  );
}
```

#### Fetch Responses

```jsx
import { getSurveyResponses, getSurveyStats } from '../services/formbricks';

// Get all responses
const responses = await getSurveyResponses(surveyId);

// Get statistics
const stats = await getSurveyStats(surveyId);
console.log(`Completion rate: ${stats.completionRate}%`);
```

#### Sync to Admissions

```jsx
import { syncResponsesToCandidates } from '../services/formbricks';
import { useAdmissionsStore } from '../store/admissionsStore';

const { addCandidate } = useAdmissionsStore();

const results = await syncResponsesToCandidates(
  surveyId,
  async (candidate) => {
    await addCandidate({
      ...candidate,
      stage: 'lead',
      source: 'formbricks',
    });
  }
);

console.log(`Synced ${results.synced}/${results.total} responses`);
```

## Available Components

### `<FormbricksForm />`

Props:
- `surveyId` (required): Survey ID from Formbricks
- `userId` (optional): User identifier for tracking
- `attributes` (optional): User attributes for personalization
- `onComplete` (optional): Callback when form is submitted
- `onClose` (optional): Callback when form is closed
- `className` (optional): Additional CSS classes

## Available Services

### `formbricks.js`

- `getSurveyResponses(surveyId)` - Fetch all responses for a survey
- `getResponse(responseId)` - Fetch a specific response
- `getSurveys()` - List all surveys
- `getSurveyStats(surveyId)` - Get completion statistics
- `transformResponseToCandidate(response)` - Convert response to candidate format
- `syncResponsesToCandidates(surveyId, callback)` - Batch sync to admissions

## Use Cases

### 1. Admission Application

**Survey:** Candidature Epitech
**Questions:**
- Personal info (nom, prénom, email, téléphone)
- Education background
- Motivation
- Technical experience

**Workflow:**
1. Candidate fills form on public page
2. Response stored in Formbricks
3. Auto-sync to Admissions dashboard as "Lead"
4. Staff reviews and progresses through pipeline

### 2. Student Satisfaction

**Survey:** Satisfaction Étudiants
**Context:** Mid-semester check-in

**Workflow:**
1. Display in Student Portal
2. Track completion rate
3. Generate reports for pedagogical team
4. Identify at-risk students

### 3. Course Feedback

**Survey:** Feedback Module
**Context:** After module completion

**Workflow:**
1. Trigger display after module end date
2. Collect feedback on content, instructor, difficulty
3. Analytics in Dashboard → Reports
4. Improve curriculum based on data

## API Endpoints

Formbricks API is accessible at `http://localhost:3002/api/v1`:

```bash
# Get all responses
curl -H "x-api-key: YOUR_API_KEY" \
  http://localhost:3002/api/v1/responses?surveyId=SURVEY_ID

# Get specific response
curl -H "x-api-key: YOUR_API_KEY" \
  http://localhost:3002/api/v1/responses/RESPONSE_ID

# List surveys
curl -H "x-api-key: YOUR_API_KEY" \
  http://localhost:3002/api/v1/surveys
```

## Troubleshooting

### Form not loading

1. Check Environment ID is configured in Settings
2. Verify survey ID is correct
3. Check browser console for errors
4. Ensure Formbricks container is running: `docker ps | grep formbricks`

### Responses not syncing

1. Verify API key has correct permissions
2. Check network tab for API call failures
3. Ensure survey has at least one response
4. Check response data structure matches expected format

### Connection test fails

1. Verify Formbricks is accessible at configured URL
2. Check API key is valid (regenerate if needed)
3. Check CORS settings in docker-compose.yml

## Best Practices

1. **One survey per use case**: Don't reuse the same survey for different purposes
2. **Always provide userId**: Helps with tracking and follow-ups
3. **Use attributes for segmentation**: Track source, campaign, cohort, etc.
4. **Handle completion callbacks**: Sync data immediately or queue for processing
5. **Monitor completion rates**: Low rates indicate form issues
6. **Keep forms short**: Higher completion with fewer questions
7. **Test with real data**: Preview form before deploying

## Next Steps

1. Create your first survey in Formbricks
2. Configure integration in Settings
3. Add `<FormbricksForm />` to Admissions page
4. Test the full flow
5. Set up automatic sync with `syncResponsesToCandidates()`
6. Create dashboard widgets showing form stats
