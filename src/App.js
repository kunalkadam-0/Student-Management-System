import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/login/LoginPage';
import AdminDashboard from './components/admin/AdminDashboard';
import TeacherDashboard from './components/teacher/TeacherDashboard';
import StudentDashboard from './components/student/StudentDashboard';
import TeacherCourses from './components/teacher/TeacherCourses';
import CourseStudents from './components/teacher/CourseStudents';
import TeacherAssignments from './components/teacher/TeacherAssignments';
import AddAssignment from './components/teacher/AddAssignment';
import TeacherAttendanceHome from './components/teacher/TeacherAttendanceHome';
import ViewAttendance from './components/teacher/ViewAttendance';
import TakeAttendance from './components/teacher/TakeAttendance';
import TeacherProfile from './components/teacher/TeacherProfile';
import StudentAssignments from './components/student/StudentAssignments';
import StudentProfile from './components/student/StudentProfile';
import StudentCourses from './components/student/StudentCourses';



function App() {
    const [loggedInTeacherId, setLoggedInTeacherId] = useState(null);
    const [loggedInStudentId, setLoggedInStudentId] = useState(null);
    const [loadingAuth, setLoadingAuth] = useState(true);

    useEffect(() => {
        const storedTeacherId = localStorage.getItem('teacherId');
        if (storedTeacherId) {
            setLoggedInTeacherId(storedTeacherId);
        }
        const storedStudentId = localStorage.getItem('studentId');
        if (storedStudentId) {
            setLoggedInStudentId(storedStudentId);
        }
        setLoadingAuth(false); // Authentication check complete
    }, []);

    const handleTeacherLogin = (id) => {
        localStorage.setItem('teacherId', id);
        setLoggedInTeacherId(id);
    };

    const handleStudentLogin = (id) => {
        localStorage.setItem('studentId', id);
        setLoggedInStudentId(id);
    };

    const RequireTeacherAuth = ({ children }) => {
        if (loadingAuth) {
            return <div>Loading authentication...</div>; // Or a spinner
        }
        if (!loggedInTeacherId) {
            // Redirect to login if not authenticated
            return <Navigate to="/login" />;
        }
        return children;
    };

    const RequireStudentAuth = ({ children }) => {
        if (loadingAuth) {
            return <div>Loading authentication...</div>; // Or a spinner
        }
        if (!loggedInStudentId) {
            return <Navigate to="/login" />;
        }
        return children;
    };

    return (
        <Router>
            <Routes>
                <Route path="/" element={<LoginPage onTeacherLogin={handleTeacherLogin} onStudentLogin={handleStudentLogin} />} />
                <Route path="/login" element={<LoginPage onTeacherLogin={handleTeacherLogin} onStudentLogin={handleStudentLogin} />} />
                <Route path="/admin/*" element={<AdminDashboard />} />

                {/* Protected Teacher Routes */}
                <Route path="/teacher/dashboard/*" element={
                    <RequireTeacherAuth>
                        <TeacherDashboard loggedInTeacherId={loggedInTeacherId} />
                    </RequireTeacherAuth>
                }>
                    <Route index element={
                        <div>
                            <h2>Welcome to Teacher Dashboard!</h2>
                        </div>
                    } />
                    <Route path="courses" element={<TeacherCourses />} />
                    <Route path="courses/:courseId/students" element={<CourseStudents />} />
                    <Route path="assignments" element={<TeacherAssignments />} />
                    <Route path="assignments/add/:courseId" element={<AddAssignment />} />
                    <Route path="attendance" element={<TeacherAttendanceHome />} />
                    <Route path="attendance/view" element={<ViewAttendance />} />
                    <Route path="attendance/take" element={<TakeAttendance />} />
                    <Route path="profile" element={<TeacherProfile loggedInTeacherId={loggedInTeacherId} />} />
                </Route>

                {/* Protected Student Routes */}
                <Route path="/student/dashboard/*" element={
                    <RequireStudentAuth>
                        <StudentDashboard loggedInStudentId={loggedInStudentId} />
                    </RequireStudentAuth>
                }>
                    <Route index element={<div>Welcome to your Student Dashboard!</div>} /> {/* Default content for /student/dashboard */}
                    <Route path="assignments" element={<StudentAssignments />} />
                    <Route path="courses" element={<StudentCourses />} />
                    <Route path="profile" element={<StudentProfile />} />
                </Route>
            </Routes>
        </Router>
    );
}

export default App;