import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Clock, Code2, Copy, X, XCircle } from 'lucide-react';
import './CreateContestModal.css';

const SubmissionInspectorModal = ({ submission, candidateName, problemTitle, onClose }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!submission) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [submission, onClose]);

  if (!submission) return null;

  const verdict = (submission.verdict || submission.status || 'PENDING').toUpperCase();
  const isAc = verdict === 'ACCEPTED' || verdict === 'EVALUATED';
  const isFail = verdict.includes('WRONG') || verdict.includes('ERROR') || verdict.includes('EXCEEDED');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(submission.answer || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-container"
        style={{ maxWidth: 740 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sub-inspector-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-header-title">
            <div className="modal-header-icon" aria-hidden="true">
              <Code2 size={17} />
            </div>
            <div>
              <h3 id="sub-inspector-title">
                Submission #{submission.id} · {problemTitle}
              </h3>
              <p>
                {candidateName} · {submission.language || 'JAVA'} ·{' '}
                {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : '—'}
              </p>
            </div>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close inspector">
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <div className="inspector-meta-bar">
            <span className={`verdict-chip ${isAc ? 'ac' : isFail ? 'wa' : 'pending'}`}>
              {isAc && <CheckCircle2 size={12} aria-hidden="true" />}
              {isFail && <XCircle size={12} aria-hidden="true" />}
              {!isAc && !isFail && <Clock size={12} aria-hidden="true" />}
              {verdict === 'EVALUATED' ? 'ACCEPTED' : verdict.replace(/_/g, ' ')}
            </span>
            <span className="pill-neutral">Score: {submission.score ?? 0} pts</span>
            {submission.runtimeMs != null && <span className="pill-neutral">Runtime: {submission.runtimeMs} ms</span>}
          </div>

          {submission.feedback && (
            <div className="inspector-box">
              <div className="inspector-box-label">Judge Diagnostics</div>
              <div className="inspector-box-text">{submission.feedback}</div>
            </div>
          )}

          {submission.actualOutput && (
            <div className="inspector-box">
              <div className="inspector-box-label">Actual Output</div>
              <pre className="telemetry-pre" style={{ margin: 0 }}>{submission.actualOutput}</pre>
            </div>
          )}

          <div className="inspector-box">
            <div className="inspector-code-head">
              <span className="inspector-box-label">Submitted Source Code</span>
              <button type="button" className="btn-secondary-action" onClick={handleCopy} style={{ padding: '4px 10px', fontSize: 11.5 }}>
                {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                <span>{copied ? 'Copied' : 'Copy code'}</span>
              </button>
            </div>
            <pre className="telemetry-pre" style={{ margin: 0, maxHeight: 320 }}>
              {submission.answer || '// No source code recorded'}
            </pre>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubmissionInspectorModal;
