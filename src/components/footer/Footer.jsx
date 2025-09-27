// src/components/Footer.jsx
import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-dark text-light py-3 mt-5">
            <div className="container">
                <div className="row justify-content-center"> {/* Center the content horizontally */}
                    <div className="col-md-6 text-center"> {/* Center the text within this column */}
                        <p>&copy; {new Date().getFullYear()} Student Management System</p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;