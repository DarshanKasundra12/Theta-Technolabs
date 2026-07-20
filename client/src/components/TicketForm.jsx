import React, { useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/tickets';

function TicketForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState('medium');
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormSuccess('');
    setFormError('');

    if (!title.trim()) {
      setFormError('Ticket title is required.');
      return;
    }
    if (title.length > 50) {
      setFormError('Title must be less than 50 characters.');
      return;
    }
    if (!description.trim()) {
      setFormError('Issue description is required.');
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

      setFormSuccess('Ticket submitted successfully!');
      setTitle('');
      setDescription('');
      setCategory('general');
      setPriority('medium');

      window.dispatchEvent(new CustomEvent('tickets-changed'));

    } catch (err) {
      setFormError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="form-card">
      <h2 className="section-title">New Ticket</h2>
      
      {formSuccess && (
        <div className="alert alert-success">
          <span>✓</span> {formSuccess}
        </div>
      )}
      {formError && (
        <div className="alert alert-error">
          <span>✗</span> {formError}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="title">Issue Title (Short)</label>
          <input
            id="title"
            type="text"
            className="form-input"
            placeholder="e.g. Printer Offline, Login Bug"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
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
            onChange={(e) => setDescription(e.target.value)}
            disabled={submitting}
            required
          />
        </div>

        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Support Ticket'}
        </button>
      </form>
    </section>
  );
}

export default TicketForm;
