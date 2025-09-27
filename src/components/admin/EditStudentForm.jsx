import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';

const EditStudentForm = () => {
    const navigate = useNavigate();
    const { id } = useParams(); // Get the student ID from the route parameters
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [availableCourses, setAvailableCourses] = useState([]);
    const [assignedCourses, setAssignedCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchStudentDetails = async () => {
            setLoading(true);
            setError(null);
            try {
                const studentResponse = await fetch(`http://localhost:3001/students/${id}`);
                if (!studentResponse.ok) {
                    throw new Error(`HTTP error! status: ${studentResponse.status}`);
                }
                const studentData = await studentResponse.json();
                setName(studentData.name);
                setEmail(studentData.email);
                setAssignedCourses(studentData.courses || []);
            } catch (err) {
                setError(err.message);
            }

            try {
                const coursesResponse = await fetch('http://localhost:3001/courses');
                if (!coursesResponse.ok) {
                    throw new Error(`HTTP error! status: ${coursesResponse.status}`);
                }
                const coursesData = await coursesResponse.json();
                setAvailableCourses(coursesData);
            } catch (err) {
                setError(err.message);
            }
            setLoading(false);
        };

        fetchStudentDetails();
    }, [id]);

    const handleCourseChange = (e) => {
        const courseName = availableCourses.find(course => course.id === e.target.value)?.name;
        if (courseName) {
            if (e.target.checked) {
                setAssignedCourses([...assignedCourses, courseName]);
            } else {
                setAssignedCourses(assignedCourses.filter(name => name !== courseName));
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`http://localhost:3001/students/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, courses: assignedCourses }),
            });
            if (response.ok) {
                navigate('/admin/students');
            } else {
                console.error('Failed to update student');
            }
        } catch (error) {
            console.error('Error updating student:', error);
        }
    };

    if (loading) return <div>Loading student details and courses...</div>;
    if (error) return <div>Error loading data: {error}</div>;

    return (
        <div>
            <h2>Edit Student</h2>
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
                    <label className="form-label">Assign Courses:</label>
                    {availableCourses.map((course) => (
                        <div key={course.id} className="form-check">
                            <input
                                type="checkbox"
                                className="form-check-input"
                                value={course.id}
                                checked={assignedCourses.includes(course.name)}
                                onChange={handleCourseChange}
                                id={`course-${course.id}`}
                            />
                            <label className="form-check-label" htmlFor={`course-${course.id}`}>
                                {course.name} ({course.code})
                            </label>
                        </div>
                    ))}
                </div>
                <button type="submit" className="btn btn-primary">Update Student</button>
                <Link to="/admin/students" className="btn btn-secondary ms-2">Cancel</Link>
            </form>
        </div>
    );
};

export default EditStudentForm;