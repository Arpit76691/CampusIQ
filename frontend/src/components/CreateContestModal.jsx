import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, CheckCircle2, Code2, Send, Trophy, X } from 'lucide-react';
import './CreateContestModal.css';

const SUBJECT_OPTIONS = ['DSA', 'DBMS', 'CN', 'OS', 'FSD', 'Cloud Computing'];
const DIFFICULTY_OPTIONS = ['Easy', 'Medium', 'Hard'];

const getDefaultStartTime = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

const getDefaultEndTime = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

const CreateContestModal = ({ isOpen, onClose, token, onContestCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: 'DSA',
    difficulty: 'Medium',
    startTime: getDefaultStartTime(),
    endTime: getDefaultEndTime(),
    maxParticipants: 150,
  });

  const [includeProblem, setIncludeProblem] = useState(true);
  const [problemData, setProblemData] = useState({
    title: '',
    description: '',
    points: 100,
    type: 'CODING',
    correctAnswer: 'Optimal solution with O(N) complexity',
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProblemChange = (e) => {
    const { name, value } = e.target;
    setProblemData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!formData.title.trim()) {
      setErrorMsg('Contest title is required.');
      return;
    }

    if (!formData.startTime || !formData.endTime) {
      setErrorMsg('Both start time and end time are required.');
      return;
    }

    if (new Date(formData.endTime) <= new Date(formData.startTime)) {
      setErrorMsg('End time must be after start time.');
      return;
    }

    setLoading(true);

    try {
      const authHeader = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const contestPayload = {
        title: formData.title.trim(),
        description: formData.description.trim() || 'CampusIQ Competitive Programming Challenge',
        subject: formData.subject,
        difficulty: formData.difficulty,
        startTime: `${formData.startTime}:00`,
        endTime: `${formData.endTime}:00`,
        maxParticipants: parseInt(formData.maxParticipants, 10) || 100,
      };

      const contestRes = await axios.post(
        `${import.meta.env.VITE_API_URL}/contests`,
        contestPayload,
        authHeader
      );

      const createdContest = contestRes.data;

      if (includeProblem && problemData.title.trim()) {
        const probPayload = {
          title: problemData.title.trim(),
          description: problemData.description.trim() || 'Solve the given algorithm problem within time constraints.',
          points: parseInt(problemData.points, 10) || 100,
          type: problemData.type,
          correctAnswer: problemData.correctAnswer,
        };

        try {
          await axios.post(
            `${import.meta.env.VITE_API_URL}/contests/${createdContest.id}/problems`,
            probPayload,
            authHeader
          );
        } catch (probErr) {
          console.warn('Contest created, but error creating attached problem:', probErr);
        }
      }

      setSuccessMsg(`Contest "${createdContest.title}" created successfully.`);

      if (onContestCreated) {
        onContestCreated(createdContest);
      }

      setTimeout(() => {
        setLoading(false);
        onClose();
      }, 1200);
    } catch (err) {
      console.error('Failed to create contest:', err);
      const serverMsg = err.response?.data?.message || err.response?.data?.error || err.message;
      setErrorMsg(`Failed to create contest: ${serverMsg}`);
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-container"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-contest-title"
      >
        <div className="modal-header">
          <div className="modal-header-title">
            <div className="modal-header-icon" aria-hidden="true">
              <Trophy size={16} />
            </div>
            <div>
              <h3 id="create-contest-title">Create New Contest</h3>
              <p>Faculty Portal · Publish algorithmic challenge to campus</p>
            </div>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errorMsg && (
              <div className="modal-alert error" role="alert">
                <AlertTriangle size={15} aria-hidden="true" style={{ flexShrink: 0 }} /> {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="modal-alert success" role="status">
                <CheckCircle2 size={15} aria-hidden="true" style={{ flexShrink: 0 }} /> {successMsg}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="contest-title">Contest Title <span className="req">*</span></label>
              <input
                id="contest-title"
                className="form-input"
                name="title"
                placeholder="e.g., Graph Algorithms Sprint & Shortest Path"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contest-subject">Subject / Domain</label>
                <select id="contest-subject" className="form-select" name="subject" value={formData.subject} onChange={handleChange}>
                  {SUBJECT_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="contest-diff">Difficulty Tier</label>
                <select id="contest-diff" className="form-select" name="difficulty" value={formData.difficulty} onChange={handleChange}>
                  {DIFFICULTY_OPTIONS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contest-start">Start Time <span className="req">*</span></label>
                <input
                  id="contest-start"
                  type="datetime-local"
                  className="form-input"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="contest-end">End Time <span className="req">*</span></label>
                <input
                  id="contest-end"
                  type="datetime-local"
                  className="form-input"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="contest-cap">Max Participant Capacity</label>
              <input
                id="contest-cap"
                type="number"
                min="10"
                max="2000"
                className="form-input"
                name="maxParticipants"
                value={formData.maxParticipants}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contest-desc">Description &amp; Learning Objectives</label>
              <textarea
                id="contest-desc"
                className="form-textarea"
                name="description"
                placeholder="Provide contest context, topics tested, rules and instructions for participants..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="problem-toggle-section">
              <div className="problem-toggle-header" onClick={() => setIncludeProblem(!includeProblem)}>
                <h4>
                  <Code2 size={15} aria-hidden="true" /> Initial Problem Setup
                </h4>
                <input
                  type="checkbox"
                  checked={includeProblem}
                  onChange={(e) => setIncludeProblem(e.target.checked)}
                  onClick={(e) => e.stopPropagation()}
                  aria-label="Include initial problem setup"
                />
              </div>

              {includeProblem && (
                <div className="problem-fields">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="prob-title">Problem Title</label>
                      <input
                        id="prob-title"
                        className="form-input"
                        name="title"
                        placeholder="e.g. Dijkstra's Shortest Path Matrix"
                        value={problemData.title}
                        onChange={handleProblemChange}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="prob-points">Points</label>
                      <input
                        id="prob-points"
                        type="number"
                        min="10"
                        max="1000"
                        className="form-input"
                        name="points"
                        value={problemData.points}
                        onChange={handleProblemChange}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="prob-desc">Problem Statement</label>
                    <textarea
                      id="prob-desc"
                      className="form-textarea"
                      name="description"
                      placeholder="Given a graph represented by an adjacency matrix, find the shortest distance from node S to all other nodes."
                      value={problemData.description}
                      onChange={handleProblemChange}
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="prob-type">Evaluation Type</label>
                      <select id="prob-type" className="form-select" name="type" value={problemData.type} onChange={handleProblemChange}>
                        <option value="CODING">CODING (Automated Sandbox)</option>
                        <option value="MCQ">MCQ (Single Answer)</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label htmlFor="prob-answer">Expected Verification Answer</label>
                      <input
                        id="prob-answer"
                        className="form-input"
                        name="correctAnswer"
                        placeholder="e.g. PriorityQueue O((V+E)logV)"
                        value={problemData.correctAnswer}
                        onChange={handleProblemChange}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              <Send size={14} aria-hidden="true" /> {loading ? 'Publishing Challenge…' : 'Publish Contest'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateContestModal;
