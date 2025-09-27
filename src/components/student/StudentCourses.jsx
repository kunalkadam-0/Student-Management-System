import React, { useState, useEffect } from 'react';

const StudentCourses = () => {
    const [studentCoursesDetails, setStudentCoursesDetails] = useState([]);
    const loggedInStudentId = localStorage.getItem('studentId');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchStudentCourses = async () => {
            setLoading(true);
            setError(null);
            try {
                const studentResponse = await fetch(`http://localhost:3001/students/${loggedInStudentId}`);
                if (!studentResponse.ok) {
                    throw new Error(`HTTP error! status: ${studentResponse.status}`);
                }
                const studentData = await studentResponse.json();
                const enrolledCourseNames = studentData.courses || []; // Assuming 'courses' is an array of course names

                if (enrolledCourseNames.length > 0) {
                    const coursesResponse = await fetch('http://localhost:3001/courses');
                    if (!coursesResponse.ok) {
                        throw new Error(`HTTP error! status: ${coursesResponse.status}`);
                    }
                    const coursesData = await coursesResponse.json();
                    // Filter courses based on the student's enrolled course names
                    const enrolledCoursesDetails = coursesData.filter(course =>
                        enrolledCourseNames.includes(course.name)
                    );
                    setStudentCoursesDetails(enrolledCoursesDetails);
                } else {
                    setStudentCoursesDetails([]);
                }
                setLoading(false);
            } catch (error) {
                setError(error.message);
                setLoading(false);
            }
        };

        if (loggedInStudentId) {
            fetchStudentCourses();
        }
    }, [loggedInStudentId]);

    if (loading) return <div>Loading your courses...</div>;
    if (error) return <div>Error loading your courses: {error}</div>;

    return (
        <div>
            <h2>Your Courses</h2>
            {studentCoursesDetails.length === 0 ? (
                <p>You are not enrolled in any courses yet.</p>
            ) : (
                <table className="table table-striped">
                    <thead>
                        <tr>
                            <th>Course Name</th>
                            <th>Course Code</th>
                            <th>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        {studentCoursesDetails.map((course) => (
                            <tr key={course.id}>
                                <td>{course.name}</td>
                                <td>{course.code}</td>
                                <td>{course.description}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default StudentCourses;