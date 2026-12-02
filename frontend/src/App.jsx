
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

const API = 'http://localhost:5000/api/admissions';

function App() {
    const [page, setPage] = useState('admission');
    const [admissions, setAdmissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [search, setSearch] = useState('');
    const [statusEmail, setStatusEmail] = useState('');
    const [studentStatus, setStudentStatus] = useState(null);

    const [form, setForm] = useState({
        fullName: '',
        email: '',
        mobile: '',
        dob: '',
        gender: '',
        address: '',
        course: '',
        qualification: '',
        percentage: '',
        document: null
    });

    // Load applications for Admin
    const loadAdmissions = async () => {
        setLoading(true);
        try {
            const response = await axios.get(API);
            setAdmissions(response.data);
        } catch (error) {
            setMessage('Unable to load applications. Check backend.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (page === 'admin') {
            loadAdmissions();
        }
    }, [page]);

    // Form input change
    const handleChange = (e) => {
        const { name, value, files } = e.target;

        setForm({
            ...form,
            [name]: files ? files[0] : value
        });
    };

    // Submit Admission
    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = new FormData();

        Object.keys(form).forEach((key) => {
            if (form[key] !== null) {
                data.append(key, form[key]);
            }
        });

        try {
            const response = await axios.post(API, data);

            setMessage(
                response.data.message +
                '. Your Application ID: ' +
                response.data.admission._id
            );

            setForm({
                fullName: '',
                email: '',
                mobile: '',
                dob: '',
                gender: '',
                address: '',
                course: '',
                qualification: '',
                percentage: '',
                document: null
            });

            e.target.reset();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Admission submission failed'
            );
        }
    };

    // Update Application Status
    const updateStatus = async (id, status) => {
        try {
            await axios.patch(`${API}/${id}/status`, { status });
            setMessage(`Application ${status} successfully`);
            loadAdmissions();
        } catch (error) {
            setMessage('Unable to update status');
        }
    };

    // Delete Application
    const deleteApplication = async (id) => {
        if (!window.confirm('Delete this application?')) return;

        try {
            await axios.delete(`${API}/${id}`);
            setMessage('Application deleted successfully');
            loadAdmissions();
        } catch (error) {
            setMessage('Unable to delete application');
        }
    };

    // Check Student Status
    const checkStatus = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.get(
                `${API}/status/${encodeURIComponent(statusEmail)}`
            );

            setStudentStatus(response.data);
            setMessage('');
        } catch (error) {
            setStudentStatus(null);
            setMessage('No application found for this email');
        }
    };

    // Dashboard counts
    const pending = admissions.filter(
        (item) => item.status === 'Pending'
    ).length;

    const approved = admissions.filter(
        (item) => item.status === 'Approved'
    ).length;

    const rejected = admissions.filter(
        (item) => item.status === 'Rejected'
    ).length;

    const filtered = admissions.filter((item) =>
        item.fullName.toLowerCase().includes(search.toLowerCase()) ||
        item.email.toLowerCase().includes(search.toLowerCase()) ||
        item.course.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="portal">

            <header className="navbar">
                <div className="brand">
                    <h2>College Admission Portal</h2>
                    <p>Student Management System</p>
                </div>

                <nav>
                    <button onClick={() => {
                        setPage('admission');
                        setMessage('');
                    }}>
                        Home
                    </button>

                    <button onClick={() => {
                        setPage('admission');
                        setMessage('');
                    }}>
                        Apply Admission
                    </button>

                    <button onClick={() => {
                        setPage('status');
                        setMessage('');
                        setStudentStatus(null);
                    }}>
                        Check Status
                    </button>

                    <button onClick={() => {
                        setPage('admin');
                        setMessage('');
                    }}>
                        Admin Dashboard
                    </button>
                </nav>
            </header>

            <main className="main-content">

                {message && (
                    <div className="message">
                        {message}
                        <button onClick={() => setMessage('')}>×</button>
                    </div>
                )}

                {/* Admission Form */}
                {page === 'admission' && (
                    <section className="card">
                        <h1>Online Admission Application</h1>
                        <p className="description">
                            Fill in your details to apply for admission.
                        </p>

                        <form onSubmit={handleSubmit}>
                            <h3>Personal Information</h3>

                            <div className="form-grid">
                                <label>
                                    Full Name *
                                    <input
                                        name="fullName"
                                        value={form.fullName}
                                        onChange={handleChange}
                                        placeholder="Enter full name"
                                        required
                                    />
                                </label>

                                <label>
                                    Email Address *
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="Enter email"
                                        required
                                    />
                                </label>

                                <label>
                                    Mobile Number *
                                    <input
                                        type="tel"
                                        name="mobile"
                                        value={form.mobile}
                                        onChange={handleChange}
                                        placeholder="10 digit mobile number"
                                        pattern="[0-9]{10}"
                                        title="Enter a 10 digit mobile number"
                                        required
                                    />
                                </label>

                                <label>
                                    Date of Birth *
                                    <input
                                        type="date"
                                        name="dob"
                                        value={form.dob}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>

                                <label>
                                    Gender *
                                    <select
                                        name="gender"
                                        value={form.gender}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </label>

                                <label>
                                    Address *
                                    <textarea
                                        name="address"
                                        value={form.address}
                                        onChange={handleChange}
                                        placeholder="Enter full address"
                                        required
                                    />
                                </label>
                            </div>

                            <h3>Academic Information</h3>

                            <div className="form-grid">
                                <label>
                                    Select Course *
                                    <select
                                        name="course"
                                        value={form.course}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select Course</option>
                                        <option value="BCA">BCA</option>
                                        <option value="MCA">MCA</option>
                                        <option value="BBA">BBA</option>
                                        <option value="MBA">MBA</option>
                                        <option value="B.Com">B.Com</option>
                                    </select>
                                </label>

                                <label>
                                    Last Qualification *
                                    <input
                                        name="qualification"
                                        value={form.qualification}
                                        onChange={handleChange}
                                        placeholder="e.g. BCA, 12th"
                                        required
                                    />
                                </label>

                                <label>
                                    Previous Exam Percentage *
                                    <input
                                        type="number"
                                        name="percentage"
                                        value={form.percentage}
                                        onChange={handleChange}
                                        placeholder="Enter percentage"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        required
                                    />
                                </label>

                                <label>
                                    Upload Document (PDF/JPG/PNG)
                                    <input
                                        type="file"
                                        name="document"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={handleChange}
                                    />
                                </label>
                            </div>

                            <button type="submit" className="submit-btn">
                                Submit Admission Application
                            </button>
                        </form>
                    </section>
                )}

                {/* Student Status */}
                {page === 'status' && (
                    <section className="card status-card">
                        <h1>Check Admission Status</h1>
                        <p className="description">
                            Enter your registered email address.
                        </p>

                        <form onSubmit={checkStatus}>
                            <label>
                                Email Address
                                <input
                                    type="email"
                                    value={statusEmail}
                                    onChange={(e) =>
                                        setStatusEmail(e.target.value)
                                    }
                                    placeholder="Enter registered email"
                                    required
                                />
                            </label>

                            <button type="submit" className="submit-btn">
                                Check Status
                            </button>
                        </form>

                        {studentStatus && (
                            <div className="status-result">
                                <h3>Application Details</h3>
                                <p>
                                    <strong>Name:</strong>{' '}
                                    {studentStatus.fullName}
                                </p>
                                <p>
                                    <strong>Course:</strong>{' '}
                                    {studentStatus.course}
                                </p>
                                <p>
                                    <strong>Application ID:</strong>{' '}
                                    {studentStatus._id}
                                </p>
                                <p>
                                    <strong>Status:</strong>{' '}
                                    <span className={
                                        `status ${studentStatus.status.toLowerCase()}`
                                    }>
                                        {studentStatus.status}
                                    </span>
                                </p>
                            </div>
                        )}
                    </section>
                )}

                {/* Admin Dashboard */}
                {page === 'admin' && (
                    <section>
                        <h1>Admin Dashboard</h1>
                        <p className="description">
                            Manage all student admission applications.
                        </p>

                        <div className="stats">
                            <div className="stat-box">
                                <h2>{admissions.length}</h2>
                                <p>Total Applications</p>
                            </div>

                            <div className="stat-box pending-box">
                                <h2>{pending}</h2>
                                <p>Pending</p>
                            </div>

                            <div className="stat-box approved-box">
                                <h2>{approved}</h2>
                                <p>Approved</p>
                            </div>

                            <div className="stat-box rejected-box">
                                <h2>{rejected}</h2>
                                <p>Rejected</p>
                            </div>
                        </div>

                        <div className="card">
                            <h2>Admission Applications</h2>

                            <input
                                className="search"
                                placeholder="Search name, email or course..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            {loading ? (
                                <p>Loading applications...</p>
                            ) : (
                                <div className="table-wrapper">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Mobile</th>
                                                <th>Course</th>
                                                <th>Percentage</th>
                                                <th>Document</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filtered.length > 0 ? (
                                                filtered.map((item) => (
                                                    <tr key={item._id}>
                                                        <td>{item.fullName}</td>
                                                        <td>{item.email}</td>
                                                        <td>{item.mobile}</td>
                                                        <td>{item.course}</td>
                                                        <td>{item.percentage}%</td>
                                                        <td>
                                                            {item.document ? (
                                                                <a
                                                                    href={`http://localhost:5000/uploads/${encodeURIComponent(item.document)}`}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                >
                                                                    View
                                                                </a>
                                                            ) : 'Not Uploaded'}
                                                        </td>
                                                        <td>
                                                            <span className={
                                                                `status ${item.status.toLowerCase()}`
                                                            }>
                                                                {item.status}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <button
                                                                className="approve"
                                                                onClick={() =>
                                                                    updateStatus(
                                                                        item._id,
                                                                        'Approved'
                                                                    )
                                                                }
                                                                disabled={item.status === 'Approved'}
                                                            >
                                                                Approve
                                                            </button>

                                                            <button
                                                                className="reject"
                                                                onClick={() =>
                                                                    updateStatus(
                                                                        item._id,
                                                                        'Rejected'
                                                                    )
                                                                }
                                                                disabled={item.status === 'Rejected'}
                                                            >
                                                                Reject
                                                            </button>

                                                            <button
                                                                className="delete"
                                                                onClick={() =>
                                                                    deleteApplication(item._id)
                                                                }
                                                            >
                                                                Delete
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="8">
                                                        No applications found
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </section>
                )}

            </main>

            <footer>
                <p>© 2026 College Admission Portal | Student Management System</p>
            </footer>

        </div>
    );
}

export default App;
