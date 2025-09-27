import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const StudentList = () => {
    const [students, setStudents] = useState([]);

    useEffect(() => {
        fetch('http://localhost:3001/students')
            .then((response) => response.json())
            .then((data) => setStudents(data))
            .catch((error) => console.error('Error fetching students:', error));
    }, []);

    const handleDeleteStudent = (id) => {
        if (window.confirm('Are you sure you want to delete this student?')) {
            fetch(`http://localhost:3001/students/${id}`, {
                method: 'DELETE',
            })
                .then((response) => {
                    if (response.ok) {
                        setStudents(students.filter((student) => student.id !== id));
                    } else {
                        console.error('Error deleting student');
                    }
                })
                .catch((error) => console.error('Error deleting student:', error));
        }
    };

    return (
        <div>
            <h2>Students</h2>
            <Link to="/admin/students/add" className="btn btn-primary mb-3">
                Add Student
            </Link>
            {students.length === 0 ? (
                <p>No students added yet.</p>
            ) : (
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Assigned Courses</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((student) => (
                            <tr key={student.id} className="student-row">
                                <td>{student.id}</td>
                                <td>{student.name}</td>
                                <td>{student.email}</td>
                                <td>{student.courses ? student.courses.join(', ') : 'No courses assigned'}</td>
                                <td>
                                    <Link to={`/admin/students/edit/${student.id}`} className="btn btn-sm btn-info me-2">
                                        Edit
                                    </Link>
                                    <button className="btn btn-sm btn-danger" onClick={() => handleDeleteStudent(student.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default StudentList;