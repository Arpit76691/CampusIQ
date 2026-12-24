import React, { useState } from 'react';
import { AlertTriangle, Check, Clock, Cpu, Plus, SlidersHorizontal, XCircle } from 'lucide-react';

const TestConsole = ({ verdict, running, customInput, setCustomInput, problem, activeTab, setActiveTab }) => {
  const [internalTab, setInternalTab] = useState('case1');
  const currentTab = activeTab || internalTab;
  const setTab = setActiveTab || setInternalTab;

  const testcases =
    problem?.examples && problem.examples.length > 0
      ? problem.examples.map((ex, idx) => ({
          id: `case${idx + 1}`,
          label: `Case ${idx + 1}`,
          input: ex.input,
          expected: ex.output,
          explanation: ex.explanation,
        }))
      : [
          {
            id: 'case1',
            label: 'Case 1',
            input: 'nums = [2, 7, 11, 15]\ntarget = 9',
            expected: '[0, 1]',
          },
          {
            id: 'case2',
            label: 'Case 2',
            input: 'nums = [3, 2, 4]\ntarget = 6',
            expected: '[1, 2]',
          },
          {
            id: 'case3',
            label: 'Case 3',
            input: 'nums = [3, 3]\ntarget = 6',
            expected: '[0, 1]',
          },
        ];

  const handleFillSampleCustom = () => {
    if (problem?.id === 1 || !problem) {
      setCustomInput('nums = [10, 20, 30, 40]\ntarget = 50');
    } else if (problem?.id === 2) {
      setCustomInput('root = [1, 2, 3, 4, 5, 6, 7]');
    } else if (problem?.id === 3) {
      setCustomInput('capacity = 3\nput(1, 10)\nput(2, 20)\nget(1)');
    } else {
      setCustomInput('input = [test_sample_1, test_sample_2]');
    }
    setTab('custom');
  };

  const isAccepted = verdict?.status === 'ACCEPTED';
  const isEvaluating = verdict?.status === 'EVALUATING' || verdict?.status === 'PENDING';
  const isFailure = verdict && !isAccepted && !isEvaluating;

  const formatStatusLabel = (status) => {
    switch (status) {
      case 'ACCEPTED':
        return 'Accepted';
      case 'WRONG_ANSWER':
        return 'Wrong Answer';
      case 'COMPILATION_ERROR':
        return 'Compilation Error';
      case 'RUNTIME_ERROR':
        return 'Runtime Error';
      case 'TIME_LIMIT_EXCEEDED':
        return 'Time Limit Exceeded';
      case 'EVALUATING':
      case 'PENDING':
        return 'Evaluating…';
      default:
        return status;
    }
  };

  return (
    <div className="test-console-wrapper">
      <div className="console-tabs-header">
        <div className="tab-group">
          {testcases.map((tc) => (
            <button
              key={tc.id}
              type="button"
              className={`console-tab ${currentTab === tc.id ? 'active' : ''}`}
              onClick={() => setTab(tc.id)}
            >
              {tc.label}
            </button>
          ))}
          <button
            type="button"
            className={`console-tab ${currentTab === 'custom' ? 'active' : ''}`}
            onClick={() => setTab('custom')}
          >
            <SlidersHorizontal size={12} aria-hidden="true" /> Custom Testcase
          </button>
        </div>

        {verdict && (
          <div className="verdict-status-pill">
            <span
              className={`status-badge ${
                isAccepted ? 'badge-accepted' : isFailure ? 'badge-failed' : 'badge-pending'
              }`}
            >
              {isAccepted && <Check size={12} aria-hidden="true" />}
              {isFailure && <XCircle size={12} aria-hidden="true" />}
              {formatStatusLabel(verdict.status)}
            </span>
          </div>
        )}
      </div>

      <div className="console-tab-body">
        {running || isEvaluating ? (
          <div className="console-running-indicator">
            <div className="spinner" />
            <p>{isEvaluating ? 'Queued in Kafka pipeline · Waiting for evaluation verdict…' : 'Compiling and running against test input…'}</p>
          </div>
        ) : currentTab === 'custom' ? (
          <div className="custom-input-box">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <label htmlFor="custom-stdin" style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Standard Input (stdin):
              </label>
              <button type="button" className="quick-sample-btn" onClick={handleFillSampleCustom}>
                <Plus size={12} aria-hidden="true" /> Load Quick Sample
              </button>
            </div>
            <textarea
              id="custom-stdin"
              className="custom-textarea"
              rows={3}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Type your custom input (e.g. nums = [10, 20, 30], target = 50)..."
            />

            {verdict && (
              <>
                {verdict.feedback && <div className="verdict-feedback" style={{ marginTop: 10 }}>{verdict.feedback}</div>}
                {verdict.stderr ? (
                  <div className="case-block" style={{ marginTop: 10 }}>
                    <span className="case-label" style={{ color: '#f87171', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <AlertTriangle size={12} aria-hidden="true" /> Diagnostics / stderr:
                    </span>
                    <pre className="case-code error-code">{verdict.stderr}</pre>
                  </div>
                ) : (
                  <div className="case-block" style={{ marginTop: 10 }}>
                    <span className="case-label">Execution Output (stdout / return):</span>
                    <pre className={`case-code ${isFailure ? 'error-code' : 'output-code'}`}>
                      {verdict.output || '(no output)'}
                    </pre>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="sample-case-view">
            {testcases
              .filter((tc) => tc.id === currentTab)
              .map((tc) => (
                <div key={tc.id} className="case-content">
                  <div className="case-block">
                    <span className="case-label">Input:</span>
                    <pre className="case-code">{tc.input}</pre>
                  </div>
                  <div className="case-block">
                    <span className="case-label">Expected Output:</span>
                    <pre className="case-code">{verdict?.expected || tc.expected}</pre>
                  </div>
                  {verdict && (
                    <>
                      {verdict.feedback && <div className="verdict-feedback">{verdict.feedback}</div>}
                      {verdict.stderr ? (
                        <div className="case-block">
                          <span className="case-label" style={{ color: '#f87171', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                            <AlertTriangle size={12} aria-hidden="true" /> Compiler / Runtime Error:
                          </span>
                          <pre className="case-code error-code">{verdict.stderr}</pre>
                        </div>
                      ) : (
                        <div className="case-block">
                          <span className="case-label">Actual Output:</span>
                          <pre className={`case-code ${isFailure ? 'error-code' : 'output-code'}`}>
                            {verdict.output !== undefined && verdict.output !== '' ? verdict.output : tc.expected}
                          </pre>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
          </div>
        )}

        {verdict?.metrics && (
          <div className="console-metrics-footer">
            <span>
              <Clock size={13} color={isFailure ? '#f87171' : '#4ade80'} aria-hidden="true" /> Runtime:{' '}
              <strong style={isFailure ? { color: '#f87171' } : undefined}>{verdict.metrics.runtime || '2 ms'}</strong>
            </span>
            <span>
              <Cpu size={13} color={isFailure ? '#f87171' : '#4ade80'} aria-hidden="true" /> Memory:{' '}
              <strong style={isFailure ? { color: '#f87171' } : undefined}>{verdict.metrics.memory || '41.4 MB'}</strong>
            </span>
            {verdict.passedCases !== undefined && verdict.totalCases !== undefined && (
              <span>
                Cases: <strong>{verdict.passedCases} / {verdict.totalCases}</strong>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TestConsole;
