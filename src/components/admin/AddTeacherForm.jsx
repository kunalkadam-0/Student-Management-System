import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const AddTeacherForm = () => {
    const navigate = useNavigate();
    const [id, setId] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [idError, setIdError] = useState('');
    const [teachers, setTeachers] = useState([]);
    const [allCourses, setAllCourses] = useState([]);
    const [selectedCourses, setSelectedCourses] = useState([]);
    const [loadingCourses, setLoadingCourses] = useState(true);
    const [errorCourses, setErrorCourses] = useState(null);

    useEffect(() => {
        fetch('http://localhost:3001/teachers')
            .then((response) => response.json())
            .then((data) => setTeachers(data))
            .catch((error) => console.error('Error fetching existing teachers:', error));

        fetch('http://localhost:3001/courses')
            .then((response) => response.json())
            .then((data) => {
                setAllCourses(data);
                setLoadingCourses(false);
            })
            .catch((error) => {
                console.error('Error fetching courses:', error);
                setErrorCourses(error);
                setLoadingCourses(false);
            });
    }, []);

    const handleIdChange = (e) => {
        setId(e.target.value);
        setIdError('');
    };

    const handleCourseChange = (e) => {
        const { value, checked } = e.target;
        if (checked) {
            setSelectedCourses([...selectedCourses, value]);
        } else {
            setSelectedCourses(selectedCourses.filter(courseId => courseId !== value));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIdError('');

        if (!id) {
            setIdError('Teacher ID is required.');
            return;
        }

        if (teachers.some((teacher) => teacher.id === parseInt(id))) {
            setIdError('Teacher ID already exists. Please choose a unique ID.');
            return;
        }

        const coursesToAdd = allCourses
            .filter(course => selectedCourses.includes(course.id))
            .map(course => ({ id: course.id, name: course.name, code: course.code }));

        try {
            const newTeacher = { id: parseInt(id), name, email, password, courses: coursesToAdd };
            const addTeacherResponse = await fetch('http://localhost:3001/teachers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newTeacher),
            });

            if (addTeacherResponse.ok) {
                navigate('/admin/teachers');
            } else {
                console.error('Failed to add teacher');
            }
        } catch (error) {
            console.error('Error adding teacher:', error);
        }
    };

    if (loadingCourses) return <div>Loading courses...</div>;
    if (errorCourses) return <div>Error loading courses: {errorCourses.message}</div>;

    return (
        <div>
            <h2>Add New Teacher</h2>
            <form onSubmit={handleSubmit}>
                <div className="mb-3">
                    <label htmlFor="id" className="form-label">Teacher ID:</label>
                    <input
                        type="number"
                        className="form-control"
                        id="id"
                        value={id}
                        onChange={handleIdChange}
                        required
                    />
                    {idError && <div className="text-danger">{idError}</div>}
                </div>
                <div className="mb-3">
                    <label htmlFor="name" className="form-label">Name:</label>
                    <input type="text" className="form-control" id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="mb-3">
                    <label htmlFor="email" className="form-label">Email:</label>
                    <input type="email" className="form-control" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="mb-3">
                    <label htmlFor="password" className="form-label">Password:</label>
                    <input type="password" className="form-control" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <div className="mb-3">
                    <label className="form-label">Assign Courses</label>
                    <div>
                        {allCourses.map((course) => (
                            <div key={course.id} className="form-check">
                                <input
                                    type="checkbox"
                                    className="form-check-input"
                                    value={course.id}
                                    checked={selectedCourses.includes(course.id)}
                                    onChange={handleCourseChange}
                                    id={`course-${course.id}`}
                                />
                                <label className="form-check-label" htmlFor={`course-${course.id}`}>
                                    {course.name} ({course.code})
                                </label>
                            </div>
                        ))}
                    </div>
                </div>
                <button type="submit" className="btn btn-primary">Add Teacher</button>
                <Link to="/admin/teachers" className="btn btn-secondary ms-2">Cancel</Link>
            </form>
        </div>
    );
};

export default AddTeacherForm;