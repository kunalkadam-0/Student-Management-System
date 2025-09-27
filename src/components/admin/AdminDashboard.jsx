import React, { useState, useEffect } from 'react';
import { Link, Routes, Route, Navigate } from 'react-router-dom';
import StudentList from './StudentList';
import AddStudentForm from './AddStudentForm';
import EditStudentForm from './EditStudentForm';
import CourseList from './CourseList';
import AddCourseForm from './AddCourseForm';
import TeacherList from './TeacherList';
import AddTeacherForm from './AddTeacherForm';
import EditTeacherForm from './EditTeacherForm';
import Navbar from '../../components/navbar/Navbar';
import AnnouncementList from './AnnouncementList';
import AddAnnouncementForm from './AddAnnouncementForm';
import Footer from '../../components/footer/Footer';

const AdminDashboard = () => {
    const [studentCount, setStudentCount] = useState(0);
    const [teacherCount, setTeacherCount] = useState(0);
    const [courseCount, setCourseCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            setError(null);
            try {
                const studentsResponse = await fetch('http://localhost:3001/students');
                const teachersResponse = await fetch('http://localhost:3001/teachers');
                const coursesResponse = await fetch('http://localhost:3001/courses');

                if (!studentsResponse.ok || !teachersResponse.ok || !coursesResponse.ok) {
                    throw new Error('Failed to fetch dashboard data');
                }

                const studentsData = await studentsResponse.json();
                const teachersData = await teachersResponse.json();
                const coursesData = await coursesResponse.json();

                setStudentCount(studentsData.length);
                setTeacherCount(teachersData.length);
                setCourseCount(coursesData.length);
                setLoading(false);

            } catch (err) {
                setError(err.message);
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    return (
        <div className="bg-light vh-100 d-flex flex-column"> {/* Added d-flex and flex-column */}
            <Navbar />
            <div className="container-fluid flex-grow-1"> {/* Added flex-grow-1 */}
                <div className="row">
                    {/* Sidebar */}
                    <nav id="sidebar" className="col-md-3 col-lg-2 d-md-block bg-white sidebar shadow-sm">
                        <div className="position-sticky pt-3">
                            <ul className="nav flex-column">
                                <li className="nav-item">
                                    <Link className="nav-link active" aria-current="page" to="/admin/dashboard">
                                        <i className="bi bi-house-door me-2"></i>
                                        Home
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/admin/students">
                                        <i className="bi bi-people me-2"></i>
                                        Students
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/admin/teachers">
                                        <i className="bi bi-person-fill me-2"></i>
                                        Teachers
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/admin/courses">
                                        <i className="bi bi-book me-2"></i>
                                        Courses
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/admin/announcements">
                                        <i className="bi bi-megaphone me-2"></i>
                                        Announcements
                                    </Link>
                                </li>
                            </ul>

                            <h6 className="sidebar-heading d-flex justify-content-between align-items-center px-3 mt-4 mb-1 text-muted">
                                <span>Admin Functions</span>
                            </h6>
                            <ul className="nav flex-column mb-2">
                                <li className="nav-item">
                                    <Link className="nav-link" to="/admin/students/add">
                                        <i className="bi bi-person-plus-fill me-2"></i>
                                        Add Student
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/admin/courses/add">
                                        <i className="bi bi-plus-square-fill me-2"></i>
                                        Add Course
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/admin/teachers/add">
                                        <i className="bi bi-person-plus-fill me-2"></i>
                                        Add Teacher
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/admin/announcements/add">
                                        <i className="bi bi-broadcast-pin me-2"></i>
                                        Add Announcement
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </nav>

                    {/* Main Content Area */}
                    <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4 py-4">
                        <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pb-2 mb-3 border-bottom">
                            <h1 className="h2">Admin Dashboard</h1>
                            <div className="btn-toolbar mb-2 mb-md-0">
                                {/* Optional: Add some quick action buttons here */}
                            </div>
                        </div>

                        {loading ? (
                            <p>Loading dashboard data...</p>
                        ) : error ? (
                            <p className="alert alert-danger">{error}</p>
                        ) : (
                            <div className="row">
                                <div className="col-md-4 mb-3">
                                    <div className="card border-primary shadow-sm">
                                        <div className="card-body">
                                            <h5 className="card-title text-primary"><i className="bi bi-people-fill me-2"></i> Total Students</h5>
                                            <p className="card-text display-4">{studentCount}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-4 mb-3">
                                    <div className="card border-success shadow-sm">
                                        <div className="card-body">
                                            <h5 className="card-title text-success"><i className="bi bi-person-badge-fill me-2"></i> Total Teachers</h5>
                                            <p className="card-text display-4">{teacherCount}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-4 mb-3">
                                    <div className="card border-info shadow-sm">
                                        <div className="card-body">
                                            <h5 className="card-title text-info"><i className="bi bi-book-fill me-2"></i> Total Courses</h5>
                                            <p className="card-text display-4">{courseCount}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <Routes>
                            <Route path="/dashboard" element={<div className="row">{/* Other dashboard content */}</div>} />
                            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
                            <Route path="/students" element={<StudentList />} />
                            <Route path="/students/add" element={<AddStudentForm />} />
                            <Route path="/students/edit/:id" element={<EditStudentForm />} />
                            <Route path="/courses" element={<CourseList />} />
                            <Route path="/courses/add" element={<AddCourseForm />} />
                            <Route path="/teachers" element={<TeacherList />} />
                            <Route path="/teachers/add" element={<AddTeacherForm />} />
                            <Route path="/teachers/edit/:id" element={<EditTeacherForm />} />
                            <Route path="/announcements" element={<AnnouncementList />} />
                            <Route path="/announcements/add" element={<AddAnnouncementForm />} />
                        </Routes>
                    </main>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default AdminDashboard;