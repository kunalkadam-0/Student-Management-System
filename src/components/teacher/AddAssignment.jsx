// src/components/teacher/AddAssignment.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const AddAssignment = ({ loggedInTeacherId }) => { // Receive loggedInTeacherId as prop
    const { courseId } = useParams(); // Get the courseId from the URL
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [assignmentTitle, setAssignmentTitle] = useState('');
    const [assignmentDescription, setAssignmentDescription] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [loadingCourse, setLoadingCourse] = useState(true);
    const [errorCourse, setErrorCourse] = useState(null);
    const [submissionStatus, setSubmissionStatus] = useState(null);

    useEffect(() => {
        const fetchCourse = async () => {
            setLoadingCourse(true);
            setErrorCourse(null);
            try {
                const response = await fetch(`http://localhost:3001/courses/${courseId}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setCourse(data);
                setLoadingCourse(false);
            } catch (error) {
                setErrorCourse(error.message);
                setLoadingCourse(false);
            }
        };

        if (courseId) {
            fetchCourse();
        }
    }, [courseId]);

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
        if (!assignmentTitle || !assignmentDescription || !dueDate || !courseId || !loggedInTeacherId) {
            setSubmissionStatus({ type: 'error', message: 'Please fill in all the assignment details.' });
            return;
        }

        try {
            const newAssignment = {
                courseId: courseId,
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
                // Redirect back to the TeacherAssignment page
                navigate('/teacher/dashboard/assignments');
            } else {
                const errorData = await response.json();
                setSubmissionStatus({ type: 'error', message: `Failed to create assignment: ${errorData.message || response.statusText}` });
            }
        } catch (error) {
            setSubmissionStatus({ type: 'error', message: `Failed to create assignment: ${error.message}` });
        }
    };

    if (loadingCourse) return <div>Loading course details...</div>;
    if (errorCourse) return <div>Error loading course details: {errorCourse}</div>;
    if (!course) return <div>No course selected.</div>;

    return (
        <div>
            <h2>Create New Assignment for {course.name} ({course.code})</h2>
            {submissionStatus && (
                <p className={submissionStatus.type}>{submissionStatus.message}</p>
            )}
            <div>
                <label htmlFor="title">Title:</label>
                <input type="text" id="title" value={assignmentTitle} onChange={handleTitleChange} />
            </div>
            <div>
                <label htmlFor="description">Description:</label>
                <textarea id="description" value={assignmentDescription} onChange={handleDescriptionChange} rows="5" />
            </div>
            <div>
                <label htmlFor="dueDate">Due Date:</label>
                <input type="date" id="dueDate" value={dueDate} onChange={handleDueDateChange} />
            </div>
            <button onClick={handleSubmitAssignment}>Submit Assignment</button>
        </div>
    );
};

export default AddAssignment;