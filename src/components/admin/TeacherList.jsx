import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const TeacherList = () => {
    const [teachers, setTeachers] = useState([]);

    useEffect(() => {
        fetch('http://localhost:3001/teachers')
            .then((response) => response.json())
            .then((data) => setTeachers(data))
            .catch((error) => console.error('Error fetching data:', error));
    }, []);

    const getCourseNames = (courses) => {
        if (!courses || courses.length === 0) {
            return 'No courses assigned';
        }
        return courses
            .map(course => `${course.name} (${course.code})`)
            .join(', ');
    };

    const handleDeleteTeacher = async (id) => {
        if (window.confirm('Are you sure you want to delete this teacher?')) {
            try {
                const response = await fetch(`http://localhost:3001/teachers/${id}`, {
                    method: 'DELETE',
                });
                if (response.ok) {
                    setTeachers(teachers.filter((teacher) => teacher.id !== id));
                } else {
                    console.error('Failed to delete teacher');
                }
            } catch (error) {
                console.error('Error deleting teacher:', error);
            }
        }
    };

    return (
        <div>
            <h2>Teachers</h2>
            <Link to="/admin/teachers/add" className="btn btn-primary mb-3">
                Add Teacher
            </Link>
            {teachers.length === 0 ? (
                <p>No teachers found.</p>
            ) : (
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Courses</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {teachers.map((teacher) => (
                            <tr key={teacher.id}>
                                <td>{teacher.id}</td>
                                <td>{teacher.name}</td>
                                <td>{teacher.email}</td>
                                <td>{getCourseNames(teacher.courses)}</td>
                                <td>
                                    <Link to={`/admin/teachers/edit/${teacher.id}`} className="btn btn-sm btn-info me-2">
                                        Edit
                                    </Link>
                                    <button
                                        className="btn btn-sm btn-danger"
                                        onClick={() => handleDeleteTeacher(teacher.id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default TeacherList;