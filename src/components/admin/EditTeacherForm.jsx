import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

const EditTeacherForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [teacher, setTeacher] = useState({ id: '', name: '', email: '', courses: [] });
    const [allCourses, setAllCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchTeacherAndCourses = async () => {
            setLoading(true);
            setError(null);
            try {
                const teacherResponse = await fetch(`http://localhost:3001/teachers/${id}`);
                if (!teacherResponse.ok) {
                    throw new Error(`HTTP error! status: ${teacherResponse.status}`);
                }
                const teacherData = await teacherResponse.json();
                setTeacher(teacherData);

                const coursesResponse = await fetch('http://localhost:3001/courses');
                if (!coursesResponse.ok) {
                    throw new Error(`HTTP error! status: ${coursesResponse.status}`);
                }
                const coursesData = await coursesResponse.json();
                setAllCourses(coursesData);

                setLoading(false);
            } catch (e) {
                setError(e.message);
                setLoading(false);
            }
        };

        fetchTeacherAndCourses();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setTeacher(prevTeacher => ({
            ...prevTeacher,
            [name]: value,
        }));
    };

    const handleCourseChange = (e) => {
        const { value, checked } = e.target;
        if (checked) {
            const courseToAdd = allCourses.find(course => course.id === value);
            if (courseToAdd) {
                setTeacher(prevTeacher => ({
                    ...prevTeacher,
                    courses: [...(prevTeacher.courses || []), { id: courseToAdd.id, name: courseToAdd.name, code: courseToAdd.code }],
                }));
            }
        } else {
            setTeacher(prevTeacher => ({
                ...prevTeacher,
                courses: (prevTeacher.courses || []).filter(course => course.id !== value),
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:3001/teachers/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(teacher),
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            navigate('/admin/teachers');
        } catch (e) {
            setError(e.message);
            setLoading(false);
        }
    };

    if (loading) return <div>Loading teacher and courses...</div>;
    if (error) return <div>Error loading data: {error}</div>;

    return (
        <div>
            <h2>Edit Teacher</h2>
            <form onSubmit={handleSubmit}>
                <div className="mb-3">
                    <label htmlFor="name" className="form-label">Name</label>
                    <input type="text" className="form-control" id="name" name="name" value={teacher.name} onChange={handleChange} />
                </div>
                <div className="mb-3">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input type="email" className="form-control" id="email" name="email" value={teacher.email} onChange={handleChange} />
                </div>
                <div className="mb-3">
                    <label className="form-label">Edit Assigned Courses</label>
                    <div>
                        {allCourses.map((course) => (
                            <div key={course.id} className="form-check">
                                <input
                                    type="checkbox"
                                    className="form-check-input"
                                    value={course.id}
                                    checked={teacher.courses ? teacher.courses.some(c => c.id === course.id) : false}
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
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <Link to="/admin/teachers" className="btn btn-secondary ms-2">Cancel</Link>
            </form>
        </div>
    );
};

export default EditTeacherForm;