import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LoginPage = ({ onTeacherLogin, onStudentLogin }) => {
    const navigate = useNavigate();
    const [selectedRole, setSelectedRole] = useState(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');

    const handleRoleSelect = (role) => {
        setSelectedRole(role);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === 'email') {
            setEmail(value);
        } else if (name === 'password') {
            setPassword(value);
        }
        setLoginError('');
    };

    const handleLogin = async () => {
        let endpoint = '';
        if (selectedRole === 'admin' && email === 'admin' && password === 'admin') {
            navigate('/admin/dashboard');
            return;
        } else if (selectedRole === 'teacher') {
            endpoint = `/teachers?email=${email}&password=${password}`;
        } else if (selectedRole === 'student') {
            endpoint = `/students?email=${email}&password=${password}`;
        }

        if (endpoint) {
            try {
                const response = await fetch(`http://localhost:3001${endpoint}`);
                const data = await response.json();

                if (data.length > 0) {
                    const user = data[0];
                    if (selectedRole === 'teacher') {
                        onTeacherLogin(user.id);
                        navigate('/teacher/dashboard');
                    } else if (selectedRole === 'student') {
                        localStorage.setItem('studentId', user.id);
                        onStudentLogin(user.id);
                        navigate('/student/dashboard');
                    }
                } else {
                    setLoginError('Invalid email or password.');
                }
            } catch (error) {
                console.error('Login failed:', error);
                setLoginError('Login failed. Please try again.');
            }
        } else {
            setLoginError('Please select a role.');
        }
    };

    const renderRoleSelection = () => (
        <div className="container d-flex justify-content-center align-items-center vh-100" style={{ backgroundColor: '#f0fff0' }}>
            <div className="row justify-content-center align-items-stretch w-100">
                <div className="col-md-4 mb-3">
                    <div className="card shadow text-center border-primary" onClick={() => handleRoleSelect('admin')} style={{ cursor: 'pointer' }}>
                        <div className="card-body d-flex flex-column justify-content-center">
                            <h5 className="card-title text-primary">Admin</h5>
                            <p className="card-text text-muted">Login as administrator</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-4 mb-3">
                    <div className="card shadow text-center border-info" onClick={() => handleRoleSelect('teacher')} style={{ cursor: 'pointer' }}>
                        <div className="card-body d-flex flex-column justify-content-center">
                            <h5 className="card-title text-info">Teacher</h5>
                            <p className="card-text text-muted">Login as teacher</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-4 mb-3">
                    <div className="card shadow text-center border-success" onClick={() => handleRoleSelect('student')} style={{ cursor: 'pointer' }}>
                        <div className="card-body d-flex flex-column justify-content-center">
                            <h5 className="card-title text-success">Student</h5>
                            <p className="card-text text-muted">Login as student</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderLoginForm = () => (
        <div className="container d-flex flex-column align-items-center justify-content-center vh-100" style={{ backgroundColor: '#f0fff0' }}>
            <h2 className="mb-4 text-secondary">{selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Login</h2>
            <div className="col-md-6 shadow p-4 bg-white rounded">
                <div className="mb-3">
                    <input
                        type="email"
                        className="form-control form-control-lg"
                        placeholder={`Email (${selectedRole})`}
                        name="email"
                        value={email}
                        onChange={handleInputChange}
                        required
                    />
                </div>
                <div className="mb-3">
                    <input
                        type="password"
                        className="form-control form-control-lg"
                        placeholder={`Password (${selectedRole})`}
                        name="password"
                        value={password}
                        onChange={handleInputChange}
                        required
                    />
                </div>
                {loginError && <div className="alert alert-danger">{loginError}</div>}
                <button className="btn btn-primary btn-lg w-100" onClick={handleLogin}>Login</button>
                <button className="btn btn-secondary mt-2 btn-lg w-100" onClick={() => setSelectedRole(null)}>Back</button>
            </div>
        </div>
    );

    return (
        <>
            {!selectedRole ? renderRoleSelection() : renderLoginForm()}
        </>
    );
};

export default LoginPage;