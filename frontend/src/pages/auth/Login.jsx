
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRole, setSelectedRole] = useState('STUDENT');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const { login, logout } = useAuth();
    const navigate = useNavigate();

    const submit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const u = await login(username, password);

            if (u.role !== selectedRole) {
                await logout();

                setError(
                    `This account is not registered as a ${selectedRole.toLowerCase()}. Please select the correct role.`
                );
                return;
            }

            navigate(
                u.role === 'ADMIN'
                    ? '/admin'
                    : u.role === 'COUNSELLOR'
                        ? '/counsellor'
                        : '/student'
            );

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Login failed. Please try again.'
            );
        }
    };

    return (
        <div className="login-page">

            <div className="login-card">

                {/* LEFT: WELLNESS IMAGE */}
                <div className="login-visual">

                    <img
                        src="/images/wellness2.jpg"
                        alt="Student mental wellness illustration"
                        className="login-background-image"
                    />

                    <div className="login-image-overlay">

                        {/* TOP BRANDING */}
                        <div className="login-brand">
                            <h1>SemaSpace</h1>
                            <p>Your wellbeing. Our priority.</p>
                        </div>

                        {/* BOTTOM CONTENT */}
                        <div className="login-bottom-content">

                            <div className="login-message">
                                <h2>Your wellbeing matters.</h2>
                                <p>
                                    Take a breath. Give yourself grace.
                                </p>
                            </div>

                            <div className="login-features">
                                <span>♡ Track your mood</span>
                                <span>✦ Practice mindfulness</span>
                                <span>☏ Find support</span>
                            </div>

                        </div>

                    </div>
                </div>

                {/* RIGHT: LOGIN FORM */}
                <div className="login-form-section">

                    <div className="login-form-container">

                        {/* MOBILE BRANDING */}
                        <div className="login-mobile-brand">
                            <h2>SemaSpace</h2>
                            <p>Your wellbeing. Our priority.</p>
                        </div>

                        {/* LOGIN HEADING */}
                        <div className="login-heading">

                            <span className="login-eyebrow">
                                SEMASPACE WELLNESS PORTAL
                            </span>

                            <h1>Welcome Back!</h1>

                            <p>
                                Sign in to continue your wellness journey.
                            </p>

                        </div>

                        {/* ERROR MESSAGE */}
                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        {/* LOGIN FORM */}
                        <form onSubmit={submit}>

                            <label className="form-label">
                                Login as
                            </label>

                            <select
                                className="form-select login-input"
                                value={selectedRole}
                                onChange={(e) =>
                                    setSelectedRole(e.target.value)
                                }
                            >
                                <option value="STUDENT">Student</option>
                                <option value="COUNSELLOR">Counsellor</option>
                                <option value="ADMIN">Admin</option>
                            </select>

                            <label className="form-label">
                                Username
                            </label>

                            <input
                                className="form-control login-input"
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) =>
                                    setUsername(e.target.value)
                                }
                                required
                            />

                            <label className="form-label">
                                Password
                            </label>

                            <div className="password-wrapper">

                                <input
                                    className="form-control login-input"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>

                            </div>

                            <button
                                type="submit"
                                className="login-submit-button"
                            >
                                Sign In →
                            </button>

                        </form>

                        {/* REGISTER LINK */}
                        <div className="login-register">
                            Don't have an account?
                            <Link to="/register">
                                {' '}Create account
                            </Link>
                        </div>

                        {/* FOOTER */}
                        <div className="login-footer">
                            <span>© 2026 SemaSpace</span>
                            <p>
                                Your wellbeing. Your journey. Your space.
                            </p>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}
