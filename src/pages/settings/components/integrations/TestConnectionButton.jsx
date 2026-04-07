import React from 'react';
import { CheckCircle, AlertCircle, TestTube } from 'lucide-react';
import { Button, Inline, Description } from '../../../../components/ui';

export default function TestConnectionButton({ onClick, disabled, isTesting, testResult }) {
  return (
    <Inline gap={3} className="pt-2">
      <Button
        variant="primary"
        onClick={onClick}
        disabled={disabled || isTesting}
        loading={isTesting}
        icon={TestTube}
      >
        {isTesting ? 'Test en cours...' : 'Tester la connexion'}
      </Button>

      {testResult && (
        <Inline gap={2} className={testResult.success ? 'text-emerald-600' : 'text-red-600'}>
          {testResult.success ? <CheckCircle size={18} strokeWidth={1.75} /> : <AlertCircle size={18} strokeWidth={1.75} />}
          <Description className={testResult.success ? 'text-emerald-600' : 'text-red-600'}>
            {testResult.message}
          </Description>
        </Inline>
      )}
    </Inline>
  );
}
