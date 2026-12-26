import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AlertTriangle, CheckCircle2, Code2, Plus, X } from 'lucide-react';
import './CreateContestModal.css';

const AddProblemModal = ({ isOpen, contest, onClose, token, onProblemAdded }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    points: 100,
    type: 'CODING',
    correctAnswer: '',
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

  if (!isOpen || !contest) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!form.title.trim()) {
      setErrorMsg('Problem title is required.');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/contests/${contest.id}/problems`,
        {
          title: form.title.trim(),
          description: form.description.trim() || 'Implement an optimal solution within time and memory limits.',
          points: parseInt(form.points, 10) || 100,
          type: form.type,
          correctAnswer: form.correctAnswer.trim() || 'Optimal solution',
        },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      setSuccessMsg(`Added "${res.data.title}" to ${contest.name}.`);
      onProblemAdded?.(res.data);
      setForm({ title: '', description: '', points: 100, type: 'CODING', correctAnswer: '' });
      setTimeout(() => {
        setLoading(false);
        setSuccessMsg('');
        onClose();
      }, 900);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Unable to add problem.');
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-container"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-problem-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-header-title">
            <div className="modal-header-icon" aria-hidden="true">
              <Code2 size={17} />
            </div>
            <div>
              <h3 id="add-problem-title">Add Problem to Contest</h3>
              <p>{contest.name}</p>
            </div>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errorMsg && (
              <div className="modal-alert error" role="alert">
                <AlertTriangle size={15} aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="modal-alert success" role="status">
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="ap-title">Problem Title <span className="req">*</span></label>
              <input
                id="ap-title"
                name="title"
                className="form-input"
                placeholder="e.g., Merge Intervals"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="ap-type">Track / Type</label>
                <select id="ap-type" name="type" className="form-select" value={form.type} onChange={handleChange}>
                  <option value="CODING">CODING</option>
                  <option value="DSA">DSA</option>
                  <option value="DBMS">DBMS</option>
                  <option value="CN">CN</option>
                  <option value="OS">OS</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="ap-points">Points</label>
                <input
                  id="ap-points"
                  name="points"
                  type="number"
                  min={10}
                  max={1000}
                  className="form-input"
                  value={form.points}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="ap-desc">Problem Statement</label>
              <textarea
                id="ap-desc"
                name="description"
                className="form-textarea"
                placeholder="Describe inputs, outputs, and complexity requirements…"
                value={form.description}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="ap-expected">Expected Output / Reference</label>
              <input
                id="ap-expected"
                name="correctAnswer"
                className="form-input"
                placeholder="e.g., [[1, 6], [8, 10], [15, 18]]"
                value={form.correctAnswer}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              <Plus size={14} aria-hidden="true" />
              {loading ? 'Saving…' : 'Add Problem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProblemModal;
