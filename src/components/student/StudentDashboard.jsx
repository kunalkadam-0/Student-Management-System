import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Navbar from '../../components/navbar/Navbar';
import Footer from '../footer/Footer';

const StudentDashboard = ({ loggedInStudentId }) => {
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
        if (location.pathname === '/student/dashboard') {
            fetchAnnouncements();
        } else {
            // Optionally clear announcements if not on the dashboard
            setAnnouncements([]);
            setLoading(false);
            setError(null);
        }
    }, [location.pathname]);

    return (
        <div className="bg-light d-flex flex-column vh-100"> {/* Use flex column for the main container */}
            <Navbar />
            <div className="container-fluid flex-grow-1"> {/* Make the content area grow to push footer down */}
                <div className="row">
                    {/* Sidebar with reduced height */}
                    <nav id="sidebar" className="col-md-3 col-lg-2 d-md-block bg-white sidebar shadow-sm sticky-top" style={{ maxHeight: 'calc(100vh - 60px)' }}>
                        <div className="position-sticky pt-3">
                            <ul className="nav flex-column">
                                <li className={`nav-item`}>
                                    <Link className={`nav-link ${location.pathname === '/student/dashboard' ? 'active' : ''}`} to="/student/dashboard">
                                        <i className="bi bi-speedometer me-2"></i>
                                        Dashboard
                                    </Link>
                                </li>
                                <li className={`nav-item`}>
                                    <Link className={`nav-link ${location.pathname.startsWith('/student/dashboard/assignments') ? 'active' : ''}`} to="/student/dashboard/assignments">
                                        <i className="bi bi-pencil-square me-2"></i>
                                        Assignments
                                    </Link>
                                </li>
                                <li className={`nav-item`}>
                                    <Link className={`nav-link ${location.pathname.startsWith('/student/dashboard/courses') ? 'active' : ''}`} to="/student/dashboard/courses">
                                        <i className="bi bi-book me-2"></i>
                                        Courses
                                    </Link>
                                </li>
                                <li className={`nav-item`}>
                                    <Link className={`nav-link ${location.pathname === '/student/dashboard/profile' ? 'active' : ''}`} to="/student/dashboard/profile">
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
                            <h1 className="h2">Student Dashboard</h1>
                        </div>

                        {/* Simple Announcement Section */}
                        {location.pathname === '/student/dashboard' && (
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
                                                    <Link to="/student/dashboard/announcements" className="btn btn-outline-secondary btn-sm">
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
                        <Outlet context={{ loggedInStudentId: loggedInStudentId }} />
                    </main>
                </div>
            </div>
            <Footer /> {/* Footer will be pushed to the bottom due to flex-grow-1 */}
        </div>
    );
};

export default StudentDashboard;