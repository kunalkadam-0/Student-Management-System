// src/components/teacher/CourseStudents.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const CourseStudents = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCourseStudents = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch('http://localhost:3001/students');
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();

                // Filter students enrolled in the current course
                const enrolledStudents = data.filter(student =>
                    student.courses && student.courses.includes(getCourseNameFromId(courseId))
                );

                setStudents(enrolledStudents);
                setLoading(false);
            } catch (e) {
                setError(e.message);
                setLoading(false);
            }
        };

        fetchCourseStudents();
    }, [courseId]);

    // Helper function to get course name from ID (assuming your courses data allows this)
    const getCourseNameFromId = (id) => {
        switch (id) {
            case 'd5b6':
                return 'reactJS';
            case '58e2':
                return 'angular';
            case 'ae45':
                return 'node';
            default:
                return '';
        }
    };

    const handleGoBack = () => {
        navigate('/teacher/dashboard/courses');
    };

    if (loading) return <div>Loading students...</div>;
    if (error) return <div>Error loading students: {error}</div>;
    if (!students || students.length === 0) return <div>No students enrolled in this course yet. <button className="btn btn-secondary mt-2" onClick={handleGoBack}>Back to Courses</button></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Students in Course: {getCourseNameFromId(courseId)}</h2>
                <button className="btn btn-secondary" onClick={handleGoBack}>Back to Courses</button>
            </div>
            <table className="table table-striped">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        {/* Add more headers for other student information if available */}
                    </tr>
                </thead>
                <tbody>
                    {students.map(student => (
                        <tr key={student.id}>
                            <td>{student.id}</td>
                            <td>{student.name}</td>
                            <td>{student.email}</td>
                            {/* Add more table data cells for other student information */}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default CourseStudents;