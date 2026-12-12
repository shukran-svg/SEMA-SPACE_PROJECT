import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function CounsellorDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const loadDashboard = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/counselling/counsellor/dashboard/');
            setData(response.data);
        } catch (err) {
            if (err.response?.status === 401) {
                navigate('/login');
                return;
            }

            setError(
                err.response?.data?.error ||
                (err.response?.status
                    ? `Unable to load your dashboard (HTTP ${err.response.status}).`
                    : 'Unable to load your dashboard.')
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner-border text-info" role="status"></div>
                <p>Initializing your counselling dashboard...</p>
            </div>
        );
    }

    const cases = data?.cases || [];

    const pending = cases.filter(c => c.status === 'PENDING').length;

    const scheduled = cases.filter(c => c.status === 'SCHEDULED').length;
    const completed = cases.filter(c => c.status === 'COMPLETED').length;

    return (
        <div className="student-dashboard">

            {/* PAGE HEADING */}
            <div className="dashboard-heading">
                <div>
                    <span className="dashboard-eyebrow">
                        SEMASPACE_COUNSELLING COMMAND CENTRE
                    </span>

                    <h2>Counsellor Overview</h2>

                    <p>
                        Manage assigned cases, appointments and student support.
                    </p>
                </div>

                <div className="dashboard-status">
                    <span className="status-dot"></span>
                    SYSTEM ONLINE
                </div>
            </div>

            {error && (
                <div className="alert alert-warning">
                    {error}
                    <button
                        className="btn btn-sm btn-outline-primary ms-3"
                        onClick={loadDashboard}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* WELCOME BANNER */}
            <div className="wellness-hero">
                <div className="hero-content">
                    <span className="hero-tag">
                        YOUR STUDENT SUPPORT SPACE
                    </span>

                    <h2>
                        Every conversation can make <span>a difference.</span>
                    </h2>

                    <p>
                        Review assigned cases, coordinate appointments
                        and provide students with a supportive environment.
                    </p>

                    <Link to="/counsellor/cases" className="hero-button">
                        View Assigned Cases →
                    </Link>
                </div>

                <div className="hero-visual">
                    <div className="neural-circle">
                        <div className="neural-inner">
                            <span>♡</span>
                        </div>
                    </div>

                    <div className="hero-orbit orbit-one"></div>
                    <div className="hero-orbit orbit-two"></div>
                </div>
            </div>

            {/* STATISTICS */}
            <div className="dashboard-section-heading">
                <div>
                    <span className="section-label">LIVE OVERVIEW</span>
                    <h4>Your counselling statistics</h4>
                </div>

                <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={loadDashboard}
                >
                    ↻ Refresh
                </button>
            </div>

            <div className="row g-3 dashboard-stats">

                <div className="col-md-6 col-xl-3">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon blue-icon">☏</div>
                        <span>Assigned Cases</span>
                        <h2>{data?.total_assigned_cases ?? cases.length}</h2>
                        <small>Your assigned student cases</small>
                    </div>
                </div>

                <div className="col-md-6 col-xl-3">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon purple-icon">◷</div>
                        <span>Pending Cases</span>
                        <h2>{pending}</h2>
                        <small>Awaiting assignment or review</small>
                    </div>
                </div>

                <div className="col-md-6 col-xl-3">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon cyan-icon">⌁</div>
                        <span>Upcoming Appointments</span>
                        <h2>{scheduled}</h2>
                        <small>Scheduled counselling appointments</small>
                    </div>
                </div>

                <div className="col-md-6 col-xl-3">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon green-icon">✓</div>
                        <span>Completed Sessions</span>
                        <h2>{completed}</h2>
                        <small>Completed counselling sessions</small>
                    </div>
                </div>

            </div>

            {/* CASE OVERVIEW */}
            <div className="dashboard-panel mt-4">

                <div className="panel-heading">
                    <div>
                        <span className="section-label">CASE MANAGEMENT</span>
                        <h5>Your Assigned Student Cases</h5>
                    </div>

                    <span className="panel-symbol">✦</span>
                </div>

                {cases.length > 0 ? (

                    <div className="resource-list">

                        {cases.map((item) => (

                            <div className="resource-item" key={item.case_reference}>

                                <div className="resource-icon">♡</div>

                                <div className="resource-information">
                                    <h6>{item.category?.replace('_', ' ')}</h6>

                                    <span>
                                        Reference: {item.case_reference}
                                    </span>

                                    <span className={`case-status ${item.status?.toLowerCase()}`}>
                                        {item.status}
                                    </span>
                                </div>

                                <Link
                                    to="/counsellor/cases"
                                    className="resource-arrow"
                                >
                                    →
                                </Link>

                            </div>

                        ))}

                    </div>

                ) : (

                    <div className="empty-state">
                        <span>♡</span>
                        <h6>No assigned cases yet.</h6>
                        <p>
                            Student cases assigned to you will appear here.
                        </p>
                    </div>

                )}

            </div>

            {/* QUICK ACTIONS */}
            <div className="dashboard-section-heading mt-4">
                <div>
                    <span className="section-label">YOUR WORKSPACE</span>
                    <h4>Quick access</h4>
                </div>
            </div>

            <div className="row g-3">

                <div className="col-md-6">
                    <Link to="/counsellor/cases" className="quick-action-card">
                        <span className="quick-action-icon">☏</span>
                        <div>
                            <h6>Manage Cases</h6>
                            <p>Review and update assigned student cases.</p>
                        </div>
                        <span className="action-arrow">→</span>
                    </Link>
                </div>

                <div className="col-md-6">
                    <Link to="/counsellor/cases" className="quick-action-card">
                        <span className="quick-action-icon">◷</span>
                        <div>
                            <h6>Appointments</h6>
                            <p>Access your assigned cases to arrange appointments.</p>
                        </div>
                        <span className="action-arrow">→</span>
                    </Link>
                </div>

            </div>

            {/* PRIVACY */}
            <div className="dashboard-panel mt-4">
                <div className="wellness-insight">
                    <div className="insight-icon">🔒</div>

                    <div>
                        <h5>Student Privacy Matters</h5>
                        <p>
                            Counselling information must be handled responsibly.
                            Students' private journal entries are not automatically
                            accessible to counsellors.
                        </p>
                    </div>
                </div>
            </div>

            {/* FOOTER */}
            <div className="dashboard-quote">
                <span>✦</span>
                <p>
                    A supportive conversation can be the beginning of positive change.
                </p>
                <span>✦</span>
            </div>

        </div>
    );
}