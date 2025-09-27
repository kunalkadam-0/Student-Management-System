// src/components/teacher/TakeAttendance.jsx
import React, { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';

const TakeAttendance = () => {
    const { loggedInTeacherId } = useOutletContext();
    const navigate = useNavigate();
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [attendanceDate, setAttendanceDate] = useState('');
    const [courses, setCourses] = useState([]);
    const [students, setStudents] = useState([]);
    const [attendanceRecords, setAttendanceRecords] = useState({}); // { studentId: status }
    const [loadingCourses, setLoadingCourses] = useState(true);
    const [errorCourses, setErrorCourses] = useState(null);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [errorStudents, setErrorStudents] = useState(null);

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
        }
    }, [loggedInTeacherId]);

    useEffect(() => {
        const fetchStudentsForCourse = async (courseId) => {
            if (!courseId) return;
            setLoadingStudents(true);
            setErrorStudents(null);
            try {
                const response = await fetch('http://localhost:3001/students');
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                const courseName = courses.find(course => course.id === courseId)?.name || '';
                const enrolledStudents = data.filter(student => student.courses && student.courses.includes(courseName));
                setStudents(enrolledStudents);
                const initialAttendance = {};
                enrolledStudents.forEach(student => {
                    initialAttendance[student.id] = 'present';
                });
                setAttendanceRecords(initialAttendance);
                setLoadingStudents(false);
            } catch (error) {
                setErrorStudents(error.message);
                setLoadingStudents(false);
            }
        };

        fetchStudentsForCourse(selectedCourseId);
    }, [selectedCourseId, courses]);

    const handleGoBack = () => {
        navigate('/teacher/dashboard/attendance');
    };

    const handleCourseChange = (event) => {
        setSelectedCourseId(event.target.value);
    };

    const handleDateChange = (event) => {
        setAttendanceDate(event.target.value);
    };

    const handleAttendanceChange = (studentId, event) => {
        setAttendanceRecords({
            ...attendanceRecords,
            [studentId]: event.target.value,
        });
    };

    const handleSubmitAttendance = async () => {
        if (!selectedCourseId || !attendanceDate || Object.keys(attendanceRecords).length === 0) {
            alert('Please select a course, date, and mark attendance for students.');
            return;
        }

        try {
            const attendanceToSend = Object.keys(attendanceRecords).map(studentId => {
                // Find the student object to get the name
                const student = students.find(s => s.id === studentId);
                const studentName = student ? student.name : 'Unknown Student'; // Handle cases where student might not be found

                return {
                    courseId: selectedCourseId,
                    date: attendanceDate,
                    studentId: studentId,
                    status: attendanceRecords[studentId],
                    teacherId: loggedInTeacherId,
                    name: studentName, // Include the student's name
                };
            });

            for (const record of attendanceToSend) {
                const response = await fetch('http://localhost:3001/attendance', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(record),
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    setErrorStudents(`Failed to submit attendance: ${errorData.message || response.statusText}`);
                    return;
                }
            }

            alert('Attendance submitted successfully!');
            setSelectedCourseId('');
            setAttendanceDate('');
            setStudents([]);
            setAttendanceRecords({});

        } catch (error) {
            setErrorStudents(`Failed to submit attendance: ${error.message}`);
        }
    };

    if (loadingCourses) return <div>Loading courses...</div>;
    if (errorCourses) return <div>Error loading courses: {errorCourses}</div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Take Attendance</h2>
                <button className="btn btn-secondary" onClick={handleGoBack}>Back to Attendance</button>
            </div>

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

            <div className="mb-3">
                <label htmlFor="date" className="form-label">Attendance Date:</label>
                <input type="date" id="date" className="form-control" value={attendanceDate} onChange={handleDateChange} />
            </div>

            {selectedCourseId && attendanceDate && (
                <div>
                    <h3>Mark Attendance for {courses.find(c => c.id === selectedCourseId)?.name} on {attendanceDate}</h3>
                    {loadingStudents ? (
                        <div>Loading students...</div>
                    ) : errorStudents ? (
                        <div className="alert alert-danger">{errorStudents}</div>
                    ) : students.length > 0 ? (
                        <table className="table table-striped">
                            <thead>
                                <tr>
                                    <th>Student Name</th>
                                    <th>Attendance</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map(student => (
                                    <tr key={student.id}>
                                        <td>{student.name}</td>
                                        <td>
                                            <select
                                                className="form-select form-select-sm"
                                                value={attendanceRecords[student.id] || 'present'}
                                                onChange={(event) => handleAttendanceChange(student.id, event)}
                                            >
                                                <option value="present">Present</option>
                                                <option value="absent">Absent</option>
                                                <option value="late">Late</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p>No students enrolled in this course.</p>
                    )}

                    {students.length > 0 && (
                        <button className="btn btn-primary" onClick={handleSubmitAttendance}>
                            Submit Attendance
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default TakeAttendance;