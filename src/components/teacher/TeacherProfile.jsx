import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const TeacherProfile = ({ loggedInTeacherId }) => {
    const [teacher, setTeacher] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        const fetchTeacherData = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`http://localhost:3001/teachers/${loggedInTeacherId}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setTeacher(data);
                setLoading(false);
            } catch (e) {
                setError(e.message);
                setLoading(false);
            }
        };

        if (loggedInTeacherId) {
            fetchTeacherData();
        } else {
            setLoading(false);
            setError('Teacher ID not provided.');
        }
    }, [loggedInTeacherId]);

    const handleGoBack = () => {
        navigate('/teacher/dashboard');
    };

    const toggleShowPassword = () => {
        setShowPassword(!showPassword);
    };

    if (loading) return <div className="d-flex justify-content-center align-items-center vh-100"><div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div></div>;
    if (error) return <div className="alert alert-danger m-4">Error loading profile: {error}</div>;
    if (!teacher) return <div className="alert alert-warning m-4">Teacher profile not found.</div>;

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-8"> {/* Increased width to col-md-8 */}
                    <div className="card shadow">
                        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                            <h2 className="mb-0">Your Profile</h2>
                            <button className="btn btn-light btn-sm" onClick={handleGoBack}>
                                <i className="bi bi-arrow-left me-2"></i>Back to Dashboard
                            </button>
                        </div>
                        <div className="card-body p-4">
                            {teacher && (
                                <div>
                                    <div className="mb-3">
                                        <strong className="form-label">Teacher ID:</strong>
                                        <p className="form-control-plaintext">{teacher.id}</p>
                                    </div>
                                    <div className="mb-3">
                                        <strong className="form-label">Name:</strong>
                                        <p className="form-control-plaintext">{teacher.name}</p>
                                    </div>
                                    <div className="mb-3">
                                        <strong className="form-label">Email:</strong>
                                        <p className="form-control-plaintext">{teacher.email}</p>
                                    </div>
                                    <div className="mb-3">
                                        <strong className="form-label">Password:</strong>
                                        <div className="d-flex align-items-center">
                                            <p className="form-control-plaintext me-2">{showPassword ? teacher.password : '••••••••'}</p>
                                            <button className="btn btn-outline-secondary btn-sm" onClick={toggleShowPassword}>
                                                {showPassword ? <i className="bi bi-eye-slash-fill"></i> : <i className="bi bi-eye-fill"></i>}
                                            </button>
                                        </div>
                                    </div>
                                    {teacher.courses && teacher.courses.length > 0 ? (
                                        <div className="mt-4">
                                            <h5 className="card-title"><i className="bi bi-mortarboard me-2"></i>Courses Teaching:</h5>
                                            <ul className="list-group">
                                                {teacher.courses.map(course => (
                                                    <li key={course.id} className="list-group-item d-flex justify-content-between align-items-center">
                                                        <span>{course.name}</span>
                                                        <span className="badge bg-secondary rounded-pill">{course.code}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ) : (
                                        <p className="mt-3 text-muted"><i className="bi bi-exclamation-triangle me-2"></i>Currently not teaching any courses.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherProfile;