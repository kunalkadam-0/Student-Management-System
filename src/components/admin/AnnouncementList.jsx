import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const AnnouncementList = () => {
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    fetch('http://localhost:3001/announcements')
      .then((response) => response.json())
      .then((data) => setAnnouncements(data))
      .catch((error) => console.error('Error fetching announcements:', error));
  }, []);

  const handleDeleteAnnouncement = async (id) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      try {
        const response = await fetch(`http://localhost:3001/announcements/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          setAnnouncements(announcements.filter((announcement) => announcement.id !== id));
        } else {
          console.error('Failed to delete announcement');
        }
      } catch (error) {
        console.error('Error deleting announcement:', error);
      }
    }
  };

  return (
    <div>
      <h2>Announcements</h2>
      <Link to="/admin/announcements/add" className="btn btn-primary mb-3">
        Add Announcement
      </Link>
      {announcements.length === 0 ? (
        <p>No announcements yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Content</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {announcements.map((announcement) => (
              <tr key={announcement.id}>
                <td>{announcement.title}</td>
                <td>{announcement.content}</td>
                <td>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDeleteAnnouncement(announcement.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AnnouncementList;