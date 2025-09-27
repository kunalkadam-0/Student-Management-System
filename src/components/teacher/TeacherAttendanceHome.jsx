// src/components/teacher/TeacherAttendanceHome.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const TeacherAttendanceHome = () => {
    const navigate = useNavigate();

    const handleGoBack = () => {
        navigate('/teacher/dashboard');
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Attendance</h2>
                <button className="btn btn-secondary" onClick={handleGoBack}>Back to Dashboard</button>
            </div>
            <p>Welcome to the Attendance section.</p>
            <div className="list-group">
                <Link to="/teacher/dashboard/attendance/take" className="list-group-item list-group-item-action">
                    Take Attendance
                </Link>
                <Link to="/teacher/dashboard/attendance/view" className="list-group-item list-group-item-action">
                    View Attendance
                </Link>
            </div>
        </div>
    );
};

export default TeacherAttendanceHome;