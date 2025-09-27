// src/components/teacher/TeacherCourses.jsx
import React, { useState, useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';

const TeacherCourses = () => {
    const { loggedInTeacherId } = useOutletContext();
    const [teacher, setTeacher] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchTeacherData = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`http://localhost:3001/teachers/${loggedInTeacherId}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setTeacher(data);
                setLoading(false);
            } catch (e) {
                setError(e.message);
                setLoading(false);
            }
        };

        if (loggedInTeacherId) {
            fetchTeacherData();
        }
    }, [loggedInTeacherId]);

    if (loading) return <div>Loading your courses...</div>;
    if (error) return <div>Error loading your courses: {error}</div>;
    if (!teacher) return <div>Teacher data not found.</div>;

    return (
        <div>
            <h2>Your Courses</h2>
            {teacher.courses && teacher.courses.length > 0 ? (
                <ul className="list-group">
                    {teacher.courses.map((course) => (
                        <li key={course.id} className="list-group-item d-flex justify-content-between align-items-center">
                            {course.name} ({course.code})
                            <Link to={`/teacher/dashboard/courses/${course.id}/students`} className="btn btn-sm btn-primary">
                                View Students
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No courses assigned to you yet.</p>
            )}
        </div>
    );
};

export default TeacherCourses;