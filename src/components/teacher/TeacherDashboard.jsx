// src/components/teacher/TeacherDashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Navbar from '../../components/navbar/Navbar';
import Footer from '../footer/Footer';

const TeacherDashboard = ({ loggedInTeacherId }) => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const location = useLocation();

    useEffect(() => {
        const fetchAnnouncements = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch('http://localhost:3001/announcements');
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setAnnouncements(data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching announcements:', error);
                setError('Failed to load announcements.');
                setLoading(false);
            }
        };

        // Fetch announcements only when on the main dashboard route
        if (location.pathname === '/teacher/dashboard') {
            fetchAnnouncements();
        } else {
            // Optionally clear announcements if not on the dashboard
            setAnnouncements([]);
            setLoading(false);
            setError(null);
        }
    }, [location.pathname]);

    return (
        <div className="bg-light vh-100 d-flex flex-column"> {/* Added d-flex and flex-column */}
            <Navbar />
            <div className="container-fluid flex-grow-1"> {/* Added flex-grow-1 to push content and let footer stick */}
                <div className="row">
                    {/* Sidebar */}
                    <nav id="sidebar" className="col-md-3 col-lg-2 d-md-block bg-white sidebar shadow-sm">
                        <div className="position-sticky pt-3">
                            <ul className="nav flex-column">
                                <li className={`nav-item`}>
                                    <Link className={`nav-link ${location.pathname === '/teacher/dashboard' ? 'active' : ''}`} to="/teacher/dashboard">
                                        <i className="bi bi-speedometer me-2"></i>
                                        Dashboard
                                    </Link>
                                </li>
                                <li className={`nav-item`}>
                                    <Link className={`nav-link ${location.pathname.startsWith('/teacher/dashboard/courses') ? 'active' : ''}`} to="/teacher/dashboard/courses">
                                        <i className="bi bi-book me-2"></i>
                                        Courses
                                    </Link>
                                </li>
                                <li className={`nav-item`}>
                                    <Link className={`nav-link ${location.pathname.startsWith('/teacher/dashboard/assignments') ? 'active' : ''}`} to="/teacher/dashboard/assignments">
                                        <i className="bi bi-pencil-square me-2"></i>
                                        Assignments
                                    </Link>
                                </li>
                                <li className={`nav-item`}>
                                    <Link className={`nav-link ${location.pathname.startsWith('/teacher/dashboard/attendance') ? 'active' : ''}`} to="/teacher/dashboard/attendance">
                                        <i className="bi bi-calendar-check me-2"></i>
                                        Attendance
                                    </Link>
                                </li>
                                <li className={`nav-item`}>
                                    <Link className={`nav-link ${location.pathname === '/teacher/dashboard/profile' ? 'active' : ''}`} to="/teacher/dashboard/profile">
                                        <i className="bi bi-person-fill me-2"></i>
                                        Profile
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </nav>

                    {/* Main Content Area */}
                    <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4 py-4">
                        <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pb-2 mb-3 border-bottom">
                            <h1 className="h2">Teacher Dashboard</h1>
                        </div>

                        {/* Simple Announcement Section */}
                        {location.pathname === '/teacher/dashboard' && (
                            <section className="mb-4">
                                <div className="bg-white shadow-sm rounded p-4">
                                    <div className="d-flex align-items-center justify-content-between mb-3">
                                        <h5 className="mb-0"><i className="bi bi-megaphone-fill me-2"></i> Latest Announcements</h5>
                                        {/* "View All" button removed */}
                                    </div>
                                    {loading ? (
                                        <div className="d-flex justify-content-center">
                                            <div className="spinner-border text-secondary" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </div>
                                    ) : error ? (
                                        <div className="alert alert-danger" role="alert">
                                            <i className="bi bi-exclamation-triangle-fill me-2"></i> {error}
                                        </div>
                                    ) : announcements.length === 0 ? (
                                        <div className="alert alert-info" role="alert">
                                            <i className="bi bi-info-circle-fill me-2"></i> No new announcements at the moment.
                                        </div>
                                    ) : (
                                        <div className="list-group">
                                            {announcements.slice(0, 3).map((announcement) => (
                                                <div key={announcement.id} className="list-group-item rounded shadow-sm mb-2 border-0">
                                                    <div className="d-flex w-100 justify-content-between">
                                                        <h6 className="mb-1 fw-bold">{announcement.title}</h6>
                                                        <small className="text-muted">Posted on: {new Date(announcement.createdAt || Date.now()).toLocaleDateString()}</small>
                                                    </div>
                                                    <p className="mb-1 text-muted">{announcement.content.substring(0, 100)}...</p>
                                                </div>
                                            ))}
                                            {announcements.length > 3 && (
                                                <div className="d-grid mt-3">
                                                    <Link to="/teacher/dashboard/announcements" className="btn btn-outline-secondary btn-sm">
                                                        View All Announcements <i className="bi bi-list-ul ms-1"></i>
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </section>
                        )}

                        {/* Outlet for nested routes */}
                        <Outlet context={{ loggedInTeacherId: loggedInTeacherId }} />
                    </main>
                </div>
            </div>
            <Footer/>
        </div>
    );
};

export default TeacherDashboard;