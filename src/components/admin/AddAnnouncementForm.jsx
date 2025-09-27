import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const AddAnnouncementForm = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3001/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, content }),
      });
      if (response.ok) {
        navigate('/admin/announcements'); // Redirect to the announcement list
      } else {
        console.error('Failed to add announcement');
      }
    } catch (error) {
      console.error('Error adding announcement:', error);
    }
  };

  return (
    <div>
      <h2>Add New Announcement</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="title" className="form-label">Title:</label>
          <input
            type="text"
            className="form-control"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="content" className="form-label">Content:</label>
          <textarea
            className="form-control"
            id="content"
            rows="5"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary">Add Announcement</button>
        <Link to="/admin/announcements" className="btn btn-secondary ms-2">Cancel</Link>
      </form>
    </div>
  );
};

export default AddAnnouncementForm;