// src/components/teacher/TeacherAssignments.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';

const TeacherAssignments = () => {
    const { loggedInTeacherId } = useOutletContext(); // Use useOutletContext here
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [loadingCourses, setLoadingCourses] = useState(true);
    const [errorCourses, setErrorCourses] = useState(null);
    const [loadingAssignments, setLoadingAssignments] = useState(true);
    const [errorAssignments, setErrorAssignments] = useState(null);
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [assignmentTitle, setAssignmentTitle] = useState('');
    const [assignmentDescription, setAssignmentDescription] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [submissionStatus, setSubmissionStatus] = useState(null);

    const fetchAssignments = useCallback(async () => {
        setLoadingAssignments(true);
        setErrorAssignments(null);
        try {
            const response = await fetch('http://localhost:3001/assignments');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            const teacherAssignments = data.filter(assignment => assignment.teacherId === loggedInTeacherId);
            setAssignments(teacherAssignments);
            setLoadingAssignments(false);
        } catch (error) {
            setErrorAssignments(error.message);
            setLoadingAssignments(false);
        }
    }, [loggedInTeacherId]);

    useEffect(() => {
        const fetchTeacherCourses = async () => {
            setLoadingCourses(true);
            setErrorCourses(null);
            try {
                const response = await fetch(`http://localhost:3001/teachers/${loggedInTeacherId}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setCourses(data.courses);
                setLoadingCourses(false);
            } catch (error) {
                setErrorCourses(error.message);
                setLoadingCourses(false);
            }
        };

        if (loggedInTeacherId) {
            fetchTeacherCourses();
            fetchAssignments();
        }
    }, [loggedInTeacherId, fetchAssignments]);

    const handleGoBack = () => {
        navigate('/teacher/dashboard');
    };

    const handleCourseChange = (event) => {
        setSelectedCourseId(event.target.value);
    };

    const handleTitleChange = (event) => {
        setAssignmentTitle(event.target.value);
    };

    const handleDescriptionChange = (event) => {
        setAssignmentDescription(event.target.value);
    };

    const handleDueDateChange = (event) => {
        setDueDate(event.target.value);
    };

    const handleSubmitAssignment = async () => {
        if (!selectedCourseId || !assignmentTitle || !assignmentDescription || !dueDate) {
            setSubmissionStatus({ type: 'error', message: 'Please fill in all the assignment details.' });
            return;
        }

        try {
            const newAssignment = {
                courseId: selectedCourseId,
                title: assignmentTitle,
                description: assignmentDescription,
                dueDate: dueDate,
                teacherId: loggedInTeacherId,
            };

            const response = await fetch('http://localhost:3001/assignments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newAssignment),
            });

            if (response.ok) {
                setSubmissionStatus({ type: 'success', message: 'Assignment created successfully!' });
                setAssignmentTitle('');
                setAssignmentDescription('');
                setDueDate('');
                setSelectedCourseId('');
                fetchAssignments();
            } else {
                const errorData = await response.json();
                setSubmissionStatus({ type: 'error', message: `Failed to create assignment: ${errorData.message || response.statusText}` });
            }
        } catch (error) {
            setSubmissionStatus({ type: 'error', message: `Failed to create assignment: ${error.message}` });
        }
    };

    const handleDeleteAssignment = async (assignmentId) => {
        try {
            const response = await fetch(`http://localhost:3001/assignments/${assignmentId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                setAssignments(assignments.filter(assignment => assignment.id !== assignmentId));
            } else {
                const errorData = await response.json();
                alert(`Failed to delete assignment: ${errorData.message || response.statusText}`);
            }
        } catch (error) {
            alert(`Failed to delete assignment: ${error.message}`);
        }
    };

    if (loadingCourses) return <div>Loading courses...</div>;
    if (errorCourses) return <div>Error loading courses: {errorCourses}</div>;
    if (loadingAssignments) return <div>Loading assignments...</div>;
    if (errorAssignments) return <div>Error loading assignments: {errorAssignments}</div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Assignments</h2>
                <button className="btn btn-secondary" onClick={handleGoBack}>Back to Dashboard</button>
            </div>

            <h3>Create New Assignment</h3>
            <div>
                <label htmlFor="course" className="form-label">Select Course:</label>
                <select id="course" className="form-select" value={selectedCourseId} onChange={handleCourseChange}>
                    <option value="">-- Select Course --</option>
                    {courses.map(course => (
                        <option key={course.id} value={course.id}>
                            {course.name} ({course.code})
                        </option>
                    ))}
                </select>
            </div>

            {selectedCourseId && (
                <div className="mt-3">
                    <h4>for {courses.find(c => c.id === selectedCourseId)?.name}</h4>
                    <div className="mb-3">
                        <label htmlFor="title" className="form-label">Title:</label>
                        <input type="text" className="form-control" id="title" value={assignmentTitle} onChange={handleTitleChange} />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="description" className="form-label">Description:</label>
                        <textarea className="form-control" id="description" value={assignmentDescription} onChange={handleDescriptionChange} rows="5" />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="dueDate" className="form-label">Due Date:</label>
                        <input type="date" className="form-control" id="dueDate" value={dueDate} onChange={handleDueDateChange} />
                    </div>
                    <button className="btn btn-primary" onClick={handleSubmitAssignment}>Submit Assignment</button>
                    {submissionStatus && (
                        <p className={`mt-2 alert alert-${submissionStatus.type === 'success' ? 'success' : 'danger'}`}>{submissionStatus.message}</p>
                    )}
                </div>
            )}

            <h3 className="mt-4">Your Assignments</h3>
            {courses.map(course => (
                <div key={course.id} className="mb-4 border-bottom pb-3">
                    <h4>{course.name} ({course.code})</h4>
                    {assignments.filter(assignment => assignment.courseId === course.id).length > 0 ? (
                        <table className="table table-striped">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Due Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {assignments
                                    .filter(assignment => assignment.courseId === course.id)
                                    .map(assignment => (
                                        <tr key={assignment.id}>
                                            <td>{assignment.title}</td>
                                            <td>{assignment.dueDate}</td>
                                            <td>
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => handleDeleteAssignment(assignment.id)}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    ) : (
                        <p>No assignments created for this course yet.</p>
                    )}
                </div>
            ))}
        </div>
    );
};

export default TeacherAssignments;