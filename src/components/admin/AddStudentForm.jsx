import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const AddStudentForm = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [availableCourses, setAvailableCourses] = useState([]);
  const [assignedCourses, setAssignedCourses] = useState([]);

  useEffect(() => {
    fetch('http://localhost:3001/courses')
      .then((response) => response.json())
      .then((data) => setAvailableCourses(data))
      .catch((error) => console.error('Error fetching courses:', error));
  }, []);

  const handleCourseChange = (e) => {
    const selectedCourse = availableCourses.find(course => course.id === e.target.value);
    if (e.target.checked) {
      setAssignedCourses([...assignedCourses, selectedCourse.name]); // Store course name
    } else {
      setAssignedCourses(assignedCourses.filter(courseName => courseName !== selectedCourse.name)); // Filter by course name
    }
    console.log("assignedCourses:", assignedCourses);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3001/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password, courses: assignedCourses }),
      });
      if (response.ok) {
        navigate('/admin/students');
      } else {
        console.error('Failed to add student');
      }
    } catch (error) {
      console.error('Error adding student:', error);
    }
  };

  return (
    <div>
      <h2>Add New Student</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="name" className="form-label">Name:</label>
          <input
            type="text"
            className="form-control"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="email" className="form-label">Email:</label>
          <input
            type="email"
            className="form-control"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="password" className="form-label">Password:</label>
          <input
            type="password"
            className="form-control"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Assign Courses:</label>
          {availableCourses.map((course) => (
            <div key={course.id} className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                value={course.id}
                checked={assignedCourses.includes(course.name)} // Check by course name
                onChange={handleCourseChange}
                id={`course-${course.id}`}
              />
              <label className="form-check-label" htmlFor={`course-${course.id}`}>
                {course.name} ({course.code})
              </label>
            </div>
          ))}
        </div>
        <button type="submit" className="btn btn-primary">Add Student</button>
        <Link to="/admin/students" className="btn btn-secondary ms-2">Cancel</Link>
      </form>
    </div>
  );
};

export default AddStudentForm;