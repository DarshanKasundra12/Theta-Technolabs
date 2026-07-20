import React, { useState } from 'react';
import { useToast } from './ToastContext';

const API_BASE_URL = import.meta.env.VITE_API_URL;

function TicketForm() {
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState('medium');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      const errMsg = 'Ticket title is required.';
      setFormError(errMsg);
      showToast(errMsg, 'error');
      return;
    }
    if (title.trim().length > 50) {
      const errMsg = 'Title cannot exceed 50 characters.';
      setFormError(errMsg);
      showToast(errMsg, 'error');
      return;
    }
    if (!description.trim()) {
      const errMsg = 'Issue description is required.';
      setFormError(errMsg);
      showToast(errMsg, 'error');
      return;
    }

    try {
      setSubmitting(true);
      
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          priority
        })
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Failed to submit ticket');
      }

      showToast('Ticket submitted successfully!', 'success');
      setTitle('');
      setDescription('');
      setCategory('general');
      setPriority('medium');

      window.dispatchEvent(new CustomEvent('tickets-changed'));

    } catch (err) {
      const errMsg = err.message || 'Something went wrong. Please try again.';
      setFormError(errMsg);
      showToast(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="form-card">
      <h2 className="section-title">New Ticket</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="title">Issue Title (Short)</label>
          <input
            id="title"
            type="text"
            className={`form-input ${formError && !title.trim() ? 'input-error' : ''}`}
            placeholder="e.g. Printer Offline, Login Bug"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (formError) setFormError('');
            }}
            disabled={submitting}
            maxLength={50}
            required
          />
        </div>
        
        <div className="form-group">
          <label className="form-label" htmlFor="category">Category</label>
          <select
            id="category"
            className="form-input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={submitting}
          >
            <option value="technical">Technical</option>
            <option value="payment">Payment</option>
            <option value="account">Account</option>
            <option value="general">General</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="priority">Priority</label>
          <select
            id="priority"
            className="form-input"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={submitting}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="description">Detailed Description</label>
          <textarea
            id="description"
            className="form-textarea"
            placeholder="Explain the technical issue or client request in detail..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (formError) setFormError('');
            }}
            disabled={submitting}
            required
          />
        </div>

        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="spinner" style={{ width: '14px', height: '14px' }}></span> Submitting...
            </span>
          ) : (
            'Submit Support Ticket'
          )}
        </button>
      </form>
    </section>
  );
}

export default TicketForm;
