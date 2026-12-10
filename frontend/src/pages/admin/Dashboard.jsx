import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function AdminDashboard() {
    const [overview, setOverview] = useState(null);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [processing, setProcessing] = useState(false);

    const [notes, setNotes] = useState({});
    const [references, setReferences] = useState({});

    const [selectedApplication, setSelectedApplication] = useState(null);

    const loadDashboard = async () => {
        setLoading(true);
        setError('');

        try {
            const [overviewResponse, applicationsResponse] =
                await Promise.all([
                    api.get('/fund/overview/'),
                    api.get('/fund/admin/applications/')
                ]);

            setOverview(overviewResponse.data);
            setApplications(
                applicationsResponse.data.applications || []
            );

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to load the fund administration dashboard.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const formatMoney = (amount) => {
        return new Intl.NumberFormat('en-KE', {
            style: 'currency',
            currency: 'KES',
            maximumFractionDigits: 2
        }).format(amount || 0);
    };

    const formatDate = (date) => {
        if (!date) return 'Not available';

        return new Date(date).toLocaleDateString('en-KE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const reviewApplication = async (id, decision) => {
        const message = decision === 'APPROVED'
            ? 'Approve this student support application?'
            : 'Reject this student support application?';

        if (!window.confirm(message)) return;

        setProcessing(true);
        setError('');
        setSuccess('');

        try {
            const response = await api.post(
                `/fund/admin/applications/${id}/review/`,
                {
                    decision,
                    administrator_notes: notes[id] || ''
                }
            );

            setSuccess(response.data.message);
            await loadDashboard();

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to review this application.'
            );
        } finally {
            setProcessing(false);
        }
    };

    const recordDisbursement = async (application) => {
        const reference = references[application.id]?.trim();

        if (!reference) {
            setError('Enter a transaction reference before recording disbursement.');
            return;
        }

        if (!window.confirm(
            `Record ${formatMoney(application.amount_requested)} as support for ${application.student}?`
        )) return;

        setProcessing(true);
        setError('');
        setSuccess('');

        try {
            const response = await api.post(
                `/fund/admin/applications/${application.id}/disburse/`,
                { reference }
            );

            setSuccess(response.data.message);

            setReferences(prev => ({
                ...prev,
                [application.id]: ''
            }));

            await loadDashboard();

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to record disbursement.'
            );
        } finally {
            setProcessing(false);
        }
    };

    const pendingCount = applications.filter(
        app => app.status === 'PENDING'
    ).length;

    const approvedCount = applications.filter(
        app => app.status === 'APPROVED'
    ).length;

    const rejectedCount = applications.filter(
        app => app.status === 'REJECTED'
    ).length;

    const disbursedCount = applications.filter(
        app => app.status === 'DISBURSED'
    ).length;

    if (loading) {
        return (
            <div className="dashboard-loading">
                <p>Initializing fund administration centre...</p>
            </div>
        );
    }

    return (
        <div className="student-dashboard">

            {/* HEADER */}
            <div className="dashboard-heading">
                <div>
                    <span className="dashboard-eyebrow">
                        SEMASPACE_ADMINISTRATION CENTRE
                    </span>

                    <h2>Fund Management Overview</h2>

                    <p>
                        Monitor contributions, review student applications
                        and manage wellness support disbursements.
                    </p>
                </div>

                <div className="dashboard-status">
                    <span className="status-dot"></span>
                    SYSTEM ONLINE
                </div>
            </div>

            {/* FEEDBACK */}
            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success">
                    {success}
                </div>
            )}

            {/* FUND STATISTICS */}
            <div className="dashboard-section-heading">
                <div>
                    <span className="section-label">
                        FINANCIAL OVERVIEW
                    </span>
                    <h4>Wellness Support Fund</h4>
                </div>

                <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={loadDashboard}
                    disabled={processing}
                >
                    ↻ Refresh
                </button>
            </div>

            <div className="row g-3 dashboard-stats">

                <div className="col-md-4">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon blue-icon">KSh</div>
                        <span>Total Contributions</span>
                        <h3>
                            {formatMoney(overview?.total_contributions)}
                        </h3>
                        <small>Confirmed donations</small>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon purple-icon">↗</div>
                        <span>Support Distributed</span>
                        <h3>
                            {formatMoney(overview?.total_disbursed)}
                        </h3>
                        <small>Recorded support payments</small>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon green-icon">✓</div>
                        <span>Available Balance</span>
                        <h3>
                            {formatMoney(overview?.available_balance)}
                        </h3>
                        <small>Remaining fund balance</small>
                    </div>
                </div>

            </div>

            {/* APPLICATION STATISTICS */}
            <div className="dashboard-section-heading mt-4">
                <div>
                    <span className="section-label">
                        APPLICATION MONITORING
                    </span>
                    <h4>Student Support Applications</h4>
                </div>
            </div>

            <div className="row g-3 dashboard-stats">

                <div className="col-md-3">
                    <div className="dashboard-stat-card">
                        <span>Pending</span>
                        <h2>{pendingCount}</h2>
                        <small>Awaiting review</small>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="dashboard-stat-card">
                        <span>Approved</span>
                        <h2>{approvedCount}</h2>
                        <small>Awaiting disbursement</small>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="dashboard-stat-card">
                        <span>Rejected</span>
                        <h2>{rejectedCount}</h2>
                        <small>Not approved</small>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="dashboard-stat-card">
                        <span>Disbursed</span>
                        <h2>{disbursedCount}</h2>
                        <small>Support recorded</small>
                    </div>
                </div>

            </div>

            {/* APPLICATION RECORDS */}
            <div className="dashboard-panel mt-4">

                <div className="panel-heading">
                    <div>
                        <span className="section-label">
                            REVIEW AND MANAGEMENT
                        </span>
                        <h5>Student Applications</h5>
                    </div>

                    <span className="panel-symbol">✦</span>
                </div>

                {applications.length > 0 ? (

                    <div className="table-responsive">

                        <table className="table align-middle">

                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Category</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Submitted</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {applications.map(application => (

                                    <tr key={application.id}>

                                        <td>
                                            <strong>
                                                {application.student}
                                            </strong>
                                            <br />
                                            <small>
                                                Application #{application.id}
                                            </small>
                                        </td>

                                        <td>
                                            {application.support_type}
                                        </td>

                                        <td>
                                            {formatMoney(
                                                application.amount_requested
                                            )}
                                        </td>

                                        <td>
                                            <span className={`fund-status ${application.status.toLowerCase()}`}>
                                                {application.status}
                                            </span>
                                        </td>

                                        <td>
                                            {formatDate(application.created_at)}
                                        </td>

                                        <td>
                                            <button
                                                className="btn btn-sm btn-outline-primary"
                                                onClick={() =>
                                                    setSelectedApplication(
                                                        selectedApplication === application.id
                                                            ? null
                                                            : application.id
                                                    )
                                                }
                                            >
                                                {selectedApplication === application.id
                                                    ? 'Close'
                                                    : 'Review'}
                                            </button>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                ) : (

                    <div className="empty-state">
                        <span>♡</span>
                        <h6>No applications available.</h6>
                        <p>
                            Student support applications will appear here.
                        </p>
                    </div>

                )}

            </div>

            {/* SELECTED APPLICATION DETAILS */}
            {selectedApplication && (() => {

                const application = applications.find(
                    app => app.id === selectedApplication
                );

                if (!application) return null;

                return (

                    <div className="dashboard-panel mt-4">

                        <div className="panel-heading">
                            <div>
                                <span className="section-label">
                                    APPLICATION DETAILS
                                </span>

                                <h5>
                                    Student: {application.student}
                                </h5>
                            </div>
                        </div>

                        <p>
                            <strong>Application ID:</strong> {application.id}
                        </p>

                        <p>
                            <strong>Support category:</strong> {application.support_type}
                        </p>

                        <p>
                            <strong>Requested amount:</strong>{' '}
                            {formatMoney(application.amount_requested)}
                        </p>

                        <div className="fund-reason">
                            <strong>Student's explanation</strong>
                            <p>{application.reason}</p>
                        </div>

                        {application.status === 'PENDING' && (

                            <>
                                <label className="form-label mt-3">
                                    Administrator Notes
                                </label>

                                <textarea
                                    className="form-control"
                                    rows="3"
                                    placeholder="Enter review notes..."
                                    value={notes[application.id] || ''}
                                    onChange={e =>
                                        setNotes(prev => ({
                                            ...prev,
                                            [application.id]: e.target.value
                                        }))
                                    }
                                />

                                <div className="d-flex gap-2 mt-3">

                                    <button
                                        className="btn btn-success"
                                        disabled={processing}
                                        onClick={() =>
                                            reviewApplication(
                                                application.id,
                                                'APPROVED'
                                            )
                                        }
                                    >
                                        ✓ Approve Application
                                    </button>

                                    <button
                                        className="btn btn-outline-danger"
                                        disabled={processing}
                                        onClick={() =>
                                            reviewApplication(
                                                application.id,
                                                'REJECTED'
                                            )
                                        }
                                    >
                                        ✕ Reject Application
                                    </button>

                                </div>
                            </>

                        )}

                        {application.status === 'APPROVED' && (

                            <div className="mt-3">

                                <div className="alert alert-info">
                                    This application has been approved.
                                    You can now record its disbursement.
                                </div>

                                <label className="form-label">
                                    Transaction Reference
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter payment transaction reference"
                                    value={references[application.id] || ''}
                                    onChange={e =>
                                        setReferences(prev => ({
                                            ...prev,
                                            [application.id]: e.target.value
                                        }))
                                    }
                                />

                                <button
                                    className="btn btn-primary mt-3"
                                    disabled={processing}
                                    onClick={() =>
                                        recordDisbursement(application)
                                    }
                                >
                                    Record Disbursement
                                </button>

                            </div>

                        )}

                        {application.status === 'DISBURSED' && (
                            <div className="alert alert-success mt-3">
                                Support has already been recorded as disbursed.
                            </div>
                        )}

                        {application.status === 'REJECTED' && (
                            <div className="alert alert-warning mt-3">
                                This application was rejected.
                            </div>
                        )}

                    </div>

                );

            })()}

            {/* ACCOUNTABILITY */}
            <div className="dashboard-panel mt-4">
                <div className="wellness-insight">
                    <div className="insight-icon">🔒</div>

                    <div>
                        <h5>Financial Accountability</h5>
                        <p>
                            Review applications carefully and ensure every
                            disbursement is supported by a valid transaction
                            reference. Student application information should
                            remain confidential.
                        </p>
                    </div>
                </div>
            </div>

        </div>
    );
}