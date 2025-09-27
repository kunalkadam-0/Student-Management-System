import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

const StudentProfile = () => {
    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [coursesData, setCoursesData] = useState([]); // To fetch full course details
    const { loggedInStudentId } = useOutletContext();

    useEffect(() => {
        const fetchStudentData = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`http://localhost:3001/students/${loggedInStudentId}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setStudent(data);
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };

        const fetchCoursesData = async () => {
            try {
                const response = await fetch('http://localhost:3001/courses');
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setCoursesData(data);
            } catch (error) {
                console.error('Error fetching courses:', error);
                setError('Failed to load course details.');
            }
        };

        if (loggedInStudentId) {
            fetchStudentData();
            fetchCoursesData(); // Fetch all course data
        } else {
            setLoading(false);
            setError('Student ID not provided.');
        }
    }, [loggedInStudentId]);

    if (loading) return <div>Loading profile information...</div>;
    if (error) return <div>Error loading profile: {error}</div>;
    if (!student) return <div>Student profile not found.</div>;

    // Match student's course names with full course details
    const enrolledCoursesFullDetails = student.courses.map(courseName =>
        coursesData.find(course => course.name === courseName)
    ).filter(course => course !== undefined); // Filter out undefined if a course name doesn't match

    return (
        <div className="container mt-4">
            <div className="bg-white shadow rounded p-4">
                <h2 className="mb-4 text-primary"><i className="bi bi-person-fill me-2"></i> Your Profile</h2>
                {student && (
                    <div>
                        <p><strong>Student ID:</strong> <span className="text-muted">{student.id}</span></p>
                        <p><strong>Name:</strong> <span className="text-muted">{student.name}</span></p>
                        <p><strong>Email:</strong> <span className="text-muted">{student.email}</span></p>
                        {enrolledCoursesFullDetails && enrolledCoursesFullDetails.length > 0 ? (
                            <div className="mt-3">
                                <h4 className="mb-2 text-success"><i className="bi bi-book-fill me-2"></i> Enrolled Courses:</h4>
                                <ul className="list-group">
                                    {enrolledCoursesFullDetails.map(course => (
                                        <li key={course.id} className="list-group-item d-flex justify-content-between align-items-center">
                                            <span className="fw-bold">{course.name}</span>
                                            <span className="badge bg-secondary rounded-pill">{course.code}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : (
                            <p className="mt-3 text-warning"><i className="bi bi-exclamation-circle-fill me-2"></i> Not currently enrolled in any courses.</p>
                        )}
                        {/* You can add more student-specific profile information here */}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentProfile;