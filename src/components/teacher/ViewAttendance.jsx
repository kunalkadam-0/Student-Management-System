// src/components/teacher/ViewAttendance.jsx
import React, { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';

const ViewAttendance = () => {
    const { loggedInTeacherId } = useOutletContext();
    const navigate = useNavigate();
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [courses, setCourses] = useState([]);
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [students, setStudents] = useState({}); // Store student names by ID
    const [loadingCourses, setLoadingCourses] = useState(true);
    const [errorCourses, setErrorCourses] = useState(null);
    const [loadingAttendance, setLoadingAttendance] = useState(false);
    const [errorAttendance, setErrorAttendance] = useState(null);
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
        const fetchAttendance = async () => {
            if (!selectedCourseId) return;

            setLoadingAttendance(true);
            setErrorAttendance(null);
            try {
                const response = await fetch(`http://localhost:3001/attendance?courseId=${selectedCourseId}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setAttendanceRecords(data);
                // Extract unique student IDs to fetch their names
                const studentIds = [...new Set(data.map(record => record.studentId).filter(id => id !== null))];
                if (studentIds.length > 0) {
                    fetchStudentNames(studentIds);
                } else {
                    setLoadingAttendance(false);
                }
            } catch (error) {
                setErrorAttendance(error.message);
                setLoadingAttendance(false);
            }
        };

        const fetchStudentNames = async (ids) => {
            setLoadingStudents(true);
            setErrorStudents(null);
            try {
                const response = await fetch(`http://localhost:3001/students?ids=${ids.join(',')}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                const names = {};
                data.forEach(student => {
                    names[student.id] = student.name;
                });
                setStudents(names);
                setLoadingStudents(false);
                setLoadingAttendance(false); // Ensure attendance loading is also marked as done
            } catch (error) {
                setErrorStudents(error.message);
                setLoadingStudents(false);
                setLoadingAttendance(false); // Ensure attendance loading is also marked as done
            }
        };

        fetchAttendance();
    }, [selectedCourseId]);

    const handleCourseChange = (event) => {
        setSelectedCourseId(event.target.value);
        setStudents({}); // Clear student names when course changes
    };

    const handleGoBack = () => {
        navigate('/teacher/dashboard/attendance');
    };

    if (loadingCourses) return <div>Loading courses...</div>;
    if (errorCourses) return <div>Error loading courses: {errorCourses}</div>;
    if (loadingAttendance || loadingStudents) return <div>Loading attendance records and student names...</div>;
    if (errorAttendance) return <div>Error loading attendance records: {errorAttendance}</div>;
    if (errorStudents) return <div>Error loading student names: {errorStudents}</div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>View Attendance</h2>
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

            {attendanceRecords.length > 0 && selectedCourseId && (
                <div className="mt-3">
                    <h3>Attendance Records for {courses.find(c => c.id === selectedCourseId)?.name}</h3>
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th>Student ID</th>
                                <th>Name</th> {/* Display Student Name */}
                                <th>Date</th>
                                <th>Status</th>
                                {/* Add more columns as needed */}
                            </tr>
                        </thead>
                        <tbody>
                            {attendanceRecords.map(record => (
                                <tr key={`${record.date}-${record.studentId}`}>
                                    <td>{record.studentId}</td>
                                    <td>{students[record.studentId] || 'N/A'}</td> {/* Use student.name from state */}
                                    <td>{record.date}</td>
                                    <td>{record.status}</td>
                                    {/* Add more data display */}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {attendanceRecords.length === 0 && selectedCourseId && !loadingAttendance && !loadingStudents && (
                <p className="mt-3">No attendance records found for the selected course.</p>
            )}
        </div>
    );
};

export default ViewAttendance;