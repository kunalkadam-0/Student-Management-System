import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';

const StudentAssignments = () => {
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [selectedCourseId, setSelectedCourseId] = useState(null);
    const [courseAssignments, setCourseAssignments] = useState([]);
    const loggedInStudentId = localStorage.getItem('studentId');
    const [loadingCourses, setLoadingCourses] = useState(true);
    const [errorCourses, setErrorCourses] = useState(null);
    const [loadingAssignments, setLoadingAssignments] = useState(false);
    const [errorAssignments, setErrorAssignments] = useState(null);

    useEffect(() => {
        const fetchEnrolledCourses = async () => {
            setLoadingCourses(true);
            setErrorCourses(null);
            try {
                const response = await fetch(`http://localhost:3001/students/${loggedInStudentId}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setEnrolledCourses(data.courses || []); // Assuming 'courses' is an array of course names
                setLoadingCourses(false);
            } catch (error) {
                setErrorCourses(error.message);
                setLoadingCourses(false);
            }
        };

        if (loggedInStudentId) {
            fetchEnrolledCourses();
        }
    }, [loggedInStudentId]);

    useEffect(() => {
        const fetchAssignmentsForCourse = async (courseId) => {
            if (courseId) {
                setLoadingAssignments(true);
                setErrorAssignments(null);
                try {
                    const response = await fetch('http://localhost:3001/assignments');
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    const data = await response.json();
                    const assignmentsForCourse = data.filter(assignment => assignment.courseId === courseId);
                    setCourseAssignments(assignmentsForCourse);
                    setLoadingAssignments(false);
                } catch (error) {
                    setErrorAssignments(error.message);
                    setLoadingAssignments(false);
                }
            } else {
                setCourseAssignments([]);
                setLoadingAssignments(false);
            }
        };

        fetchAssignmentsForCourse(selectedCourseId);
    }, [selectedCourseId]);

    const handleCourseClick = (courseName) => {
        // We need the course ID to fetch assignments. Let's find the ID from the courses data.
        fetch('http://localhost:3001/courses')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(coursesData => {
                const selectedCourse = coursesData.find(course => course.name === courseName);
                if (selectedCourse) {
                    setSelectedCourseId(selectedCourse.id);
                } else {
                    console.error(`Course ID not found for course name: ${courseName}`);
                    setSelectedCourseId(null);
                    setCourseAssignments([]);
                }
            })
            .catch(error => {
                console.error("Error fetching courses to get ID:", error);
                setSelectedCourseId(null);
                setCourseAssignments([]);
            });
    };

    const handleBackToCourses = () => {
        setSelectedCourseId(null);
        setCourseAssignments([]);
    };

    if (loadingCourses) return <div>Loading your enrolled courses...</div>;
    if (errorCourses) return <div>Error loading your enrolled courses: {errorCourses}</div>;

    return (
        <div>
            <h2>Your Assignments</h2>
            {!selectedCourseId ? (
                <div>
                    <h3>Select a Course to View Assignments</h3>
                    {enrolledCourses.length === 0 ? (
                        <p>No courses assigned to you yet.</p>
                    ) : (
                        <ul className="list-group">
                            {enrolledCourses.map((courseName) => (
                                <li key={courseName} className="list-group-item list-group-item-action" onClick={() => handleCourseClick(courseName)}>
                                    {courseName}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ) : (
                <div>
                    <h3>Assignments for {enrolledCourses.find(name => {
                        const course = courseAssignments.find(assignment => assignment.courseId === selectedCourseId);
                        return course && name === (enrolledCourses.find(cName => {
                            return (async () => {
                                const response = await fetch('http://localhost:3001/courses');
                                const data = await response.json();
                                const foundCourse = data.find(c => c.id === selectedCourseId);
                                return foundCourse ? foundCourse.name : null;
                            })();
                        }));
                    }) || 'Selected Course'}</h3>
                    {loadingAssignments ? (
                        <div>Loading assignments...</div>
                    ) : errorAssignments ? (
                        <div>Error loading assignments: {errorAssignments}</div>
                    ) : courseAssignments.length === 0 ? (
                        <p>No assignments found for this course.</p>
                    ) : (
                        <table className="table table-striped">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Description</th>
                                    <th>Due Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {courseAssignments.map((assignment) => (
                                    <tr key={assignment.id}>
                                        <td>{assignment.title}</td>
                                        <td>{assignment.description}</td>
                                        <td>{new Date(assignment.dueDate).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    <button className="btn btn-secondary" onClick={handleBackToCourses}>Back to Courses</button>
                </div>
            )}
        </div>
    );
};

export default StudentAssignments;