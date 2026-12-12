import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
    const [username, setUsername] = useState('');
    const [p1, setP1] = useState('');
    const [p2, setP2] = useState('');
    const [role, setRole] = useState('STUDENT');
    const [msg, setMsg] = useState('');
    const [error, setError] = useState('');

    const { register } = useAuth();
    const navigate = useNavigate();

    const submit = async (e) => {
        e.preventDefault();
        setError('');
        setMsg('');

        try {
            const user = await register(username, p1, p2, role);

            setMsg('Account created successfully.');
            navigate(
                user.role === 'ADMIN'
                    ? '/admin'
                    : user.role === 'COUNSELLOR'
                        ? '/counsellor'
                        : '/student/dashboard'
            );

        } catch (err) {
            setError(
                JSON.stringify(
                    err.response?.data?.errors ||
                    err.response?.data ||
                    'Registration failed'
                )
            );
        }
    };

    return (
        <div className="login-page">

            <div className="login-card">

                {/* LEFT WELLNESS IMAGE */}
                <div className="login-visual">

                    <img
                        src="/images/wellness2.jpg"
                        alt="Student wellness"
                        className="login-background-image"
                    />

                    <div className="login-image-overlay">

                        <div className="login-brand">
                            <h1>SemaSpace</h1>
                            <p>Your wellbeing. Our priority.</p>
                        </div>

                        <div className="login-message">
                            <h2>A space just for you.</h2>

                        </div>

                        <div className="login-features">
                            <span>♡ Track your mood</span>
                            <span>✦ Practice mindfulness</span>
                            <span>☏ Find support</span>
                        </div>

                    </div>
                </div>

                {/* RIGHT REGISTRATION FORM */}
                <div className="login-form-section">

                    <div className="login-form-container">

                        <div className="login-mobile-brand">
                            <h2>SemaSpace</h2>
                            <p>Your wellbeing. Our priority.</p>
                        </div>

                        <div className="login-heading">

                            <span className="login-eyebrow">
                                STUDENT WELLNESS PORTAL
                            </span>

                            <h1>Create Account</h1>

                            <p>
                                Join SemaSpace and take the first
                                step towards caring for your wellbeing.
                            </p>

                        </div>

                        {msg && (
                            <div className="alert alert-success">
                                {msg}
                            </div>
                        )}

                        {error && (
                            <div className="alert alert-danger">
                                {error}
                            </div>
                        )}

                        <form onSubmit={submit}>

                            <label className="form-label">
                                Username
                            </label>

                            <input
                                className="form-control login-input"
                                type="text"
                                placeholder="Choose a username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />

                            <label className="form-label">
                                Register as
                            </label>
                            <select
                                className="form-control login-input"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                required
                            >
                                <option value="STUDENT">Student</option>
                                <option value="COUNSELLOR">Counsellor</option>
                            </select>

                            <label className="form-label">
                                Password
                            </label>

                            <input
                                className="form-control login-input"
                                type="password"
                                placeholder="Create a password"
                                value={p1}
                                onChange={(e) => setP1(e.target.value)}
                                required
                            />

                            <label className="form-label">
                                Confirm Password
                            </label>

                            <input
                                className="form-control login-input"
                                type="password"
                                placeholder="Enter your password again"
                                value={p2}
                                onChange={(e) => setP2(e.target.value)}
                                required
                            />

                            <button
                                type="submit"
                                className="login-submit-button"
                            >
                                Create Account →
                            </button>

                        </form>

                        <div className="login-register">
                            Already have an account?

                            <Link to="/login">
                                {' '}Sign in
                            </Link>
                        </div>

                        <div className="login-footer">
                            <span>© 2026 SemaSpace</span>


                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}