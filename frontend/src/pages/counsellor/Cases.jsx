import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function CounsellorCases() {
    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [saving, setSaving] = useState(false);
    const [pendingCases, setPendingCases] = useState([]);
    const [rejecting, setRejecting] = useState({ caseReference: '', reason: '' });
    const [editing, setEditing] = useState({ caseReference: '', category: '', description: '' });

    const navigate = useNavigate();

    const [appointment, setAppointment] = useState({
        caseReference: '',
        date: '',
        time: ''
    });

    const loadCases = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api.get(
                '/counselling/counsellor/dashboard/'
            );

            setCases(response.data.cases || []);
        } catch (err) {
            if (err.response?.status === 401) {
                navigate('/login');
                return;
            }

            setError(
                err.response?.data?.error ||
                'Unable to load assigned cases. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const loadPendingCases = async () => {
        try {
            const response = await api.get('/counselling/counsellor/pending/');
            setPendingCases(response.data.cases || []);
        } catch (err) {
            if (err.response?.status === 401) {
                navigate('/login');
                return;
            }

            setError(err.response?.data?.error || 'Unable to load pending cases.');
        }
    };

    useEffect(() => {
        loadCases();
        loadPendingCases();
    }, []);

    const updateStatus = async (caseReference, status) => {
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const form = new URLSearchParams();
            form.append('status', status);

            await api.post(
                `/counselling/counsellor/case/${caseReference}/status/`,
                form,
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            setSuccess(`Case status updated to ${status}.`);
            await loadCases();

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to update case status.'
            );
        } finally {
            setSaving(false);
        }
    };

    const approveCase = async (caseReference) => {
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            await api.post(`/counselling/counsellor/case/${caseReference}/approve/`);
            setSuccess('Case approved and assigned to you.');
            await Promise.all([loadCases(), loadPendingCases()]);
        } catch (err) {
            setError(err.response?.data?.error || 'Unable to approve this case.');
        } finally {
            setSaving(false);
        }
    };

    const rejectCase = async (event) => {
        event.preventDefault();
        if (!rejecting.reason.trim()) {
            setError('A rejection reason is required.');
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            await api.post(`/counselling/counsellor/case/${rejecting.caseReference}/reject/`, {
                reason: rejecting.reason.trim()
            });
            setSuccess('Case rejected.');
            setRejecting({ caseReference: '', reason: '' });
            await loadPendingCases();
        } catch (err) {
            setError(err.response?.data?.error || 'Unable to reject this case.');
        } finally {
            setSaving(false);
        }
    };

    const openEditForm = (item) => {
        setEditing({
            caseReference: item.case_reference,
            category: item.category,
            description: item.description
        });
    };

    const editCase = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            await api.patch(
                `/counselling/counsellor/case/${editing.caseReference}/edit/`,
                {
                    category: editing.category,
                    description: editing.description
                }
            );
            setSuccess('Case details updated.');
            setEditing({ caseReference: '', category: '', description: '' });
            await loadCases();
        } catch (err) {
            setError(err.response?.data?.error || 'Unable to update this case.');
        } finally {
            setSaving(false);
        }
    };

    const completeCase = async (caseReference) => {
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            await api.post(`/counselling/counsellor/case/${caseReference}/complete/`);
            setSuccess('Case marked completed.');
            await loadCases();
        } catch (err) {
            setError(err.response?.data?.error || 'Unable to complete this case.');
        } finally {
            setSaving(false);
        }
    };

    const openAppointmentForm = (caseReference) => {
        setError('');
        setSuccess('');

        setAppointment({
            caseReference,
            date: '',
            time: ''
        });
    };

    const scheduleAppointment = async (e) => {
        e.preventDefault();

        if (!appointment.date || !appointment.time) {
            setError('Please select both an appointment date and time.');
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const form = new URLSearchParams();

            form.append('appointment_date', appointment.date);
            form.append('appointment_time', appointment.time);

            await api.post(
                `/counselling/counsellor/case/${appointment.caseReference}/schedule/`,
                form,
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            // Update the case status after scheduling.
            const statusForm = new URLSearchParams();
            statusForm.append('status', 'SCHEDULED');

            await api.post(
                `/counselling/counsellor/case/${appointment.caseReference}/status/`,
                statusForm,
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            setSuccess('Appointment scheduled successfully.');
            setAppointment({
                caseReference: '',
                date: '',
                time: ''
            });

            await loadCases();

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to schedule the appointment.'
            );
        } finally {
            setSaving(false);
        }
    };

    const getStatusClass = (status) => {
        return `case-status ${status?.toLowerCase()}`;
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <p>Loading assigned student cases...</p>
            </div>
        );
    }

    return (
        <div className="student-dashboard">

            {/* PAGE HEADING */}
            <div className="dashboard-heading">
                <div>
                    <span className="dashboard-eyebrow">
                        SEMASPACE_COUNSELLING WORKSPACE
                    </span>

                    <h2>Assigned Student Cases</h2>

                    <p>
                        Review student support requests and coordinate
                        counselling appointments.
                    </p>
                </div>

                <div className="dashboard-status">
                    <span className="status-dot"></span>
                    CASE MANAGEMENT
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

            {/* SUMMARY */}
            <div className="dashboard-section-heading">
                <div>
                    <span className="section-label">CASE OVERVIEW</span>
                    <h4>Your assigned cases</h4>
                </div>

                <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => { loadCases(); loadPendingCases(); }}
                >
                    ↻ Refresh
                </button>
            </div>

            <div className="row g-3 dashboard-stats mb-4">

                <div className="col-md-4">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon blue-icon">♡</div>
                        <span>Total Cases</span>
                        <h2>{cases.length}</h2>
                        <small>Cases assigned to you</small>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon cyan-icon">◷</div>
                        <span>Scheduled</span>
                        <h2>
                            {cases.filter(c => c.status === 'SCHEDULED').length}
                        </h2>
                        <small>Appointments arranged</small>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon green-icon">✓</div>
                        <span>Completed</span>
                        <h2>
                            {cases.filter(c => c.status === 'COMPLETED').length}
                        </h2>
                        <small>Completed support cases</small>
                    </div>
                </div>

            </div>

            {/* PENDING CASES */}
            <div className="dashboard-panel mb-4">
                <div className="panel-heading">
                    <div>
                        <span className="section-label">PENDING REVIEW</span>
                        <h5>Cases awaiting approval</h5>
                    </div>
                    <span className="panel-symbol">{pendingCases.length}</span>
                </div>

                {pendingCases.length === 0 ? (
                    <p className="empty-state">No pending counselling cases.</p>
                ) : pendingCases.map((item) => (
                    <div className="resource-item counsellor-case-item" key={item.case_reference}>
                        <div className="resource-information">
                            <h6>{item.category?.replaceAll('_', ' ')}</h6>
                            <span>Reference: {item.case_reference}</span>
                            <p className="case-description">{item.description}</p>
                            <div className="case-actions">
                                <button
                                    className="btn btn-sm btn-outline-success"
                                    onClick={() => approveCase(item.case_reference)}
                                    disabled={saving}
                                >
                                    ✓ Approve
                                </button>
                                <button
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => setRejecting({ caseReference: item.case_reference, reason: '' })}
                                    disabled={saving}
                                >
                                    × Reject
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {rejecting.caseReference && (
                    <form onSubmit={rejectCase} className="mt-3">
                        <label className="form-label">Rejection reason</label>
                        <textarea
                            className="form-control"
                            value={rejecting.reason}
                            onChange={(event) => setRejecting({ ...rejecting, reason: event.target.value })}
                            required
                        />
                        <div className="case-actions mt-2">
                            <button type="submit" className="btn btn-sm btn-danger" disabled={saving}>Confirm rejection</button>
                            <button
                                type="button"
                                className="btn btn-sm btn-link"
                                onClick={() => setRejecting({ caseReference: '', reason: '' })}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* EDIT CASE */}
            {editing.caseReference && (
                <div className="dashboard-panel mb-4">
                    <div className="panel-heading">
                        <div>
                            <span className="section-label">CASE DETAILS</span>
                            <h5>Edit assigned case</h5>
                        </div>
                    </div>
                    <form onSubmit={editCase}>
                        <label className="form-label">Category</label>
                        <select
                            className="form-control mb-3"
                            value={editing.category}
                            onChange={(event) => setEditing({ ...editing, category: event.target.value })}
                        >
                            <option value="ACADEMIC">Academic Stress</option>
                            <option value="PERSONAL">Personal Challenges</option>
                            <option value="EMOTIONAL">Emotional Support</option>
                            <option value="RELATIONSHIPS">Relationship Issues</option>
                            <option value="OTHER">Other</option>
                        </select>
                        <label className="form-label">Description</label>
                        <textarea
                            className="form-control"
                            value={editing.description}
                            onChange={(event) => setEditing({ ...editing, description: event.target.value })}
                            required
                        />
                        <div className="case-actions mt-3">
                            <button type="submit" className="btn btn-sm btn-primary" disabled={saving}>Save changes</button>
                            <button
                                type="button"
                                className="btn btn-sm btn-link"
                                onClick={() => setEditing({ caseReference: '', category: '', description: '' })}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* APPOINTMENT FORM */}
            {appointment.caseReference && (
                <div className="dashboard-panel mb-4">

                    <div className="panel-heading">
                        <div>
                            <span className="section-label">
                                APPOINTMENT MANAGEMENT
                            </span>
                            <h5>Schedule Counselling Appointment</h5>
                        </div>
                    </div>

                    <p>
                        Case reference: <strong>{appointment.caseReference}</strong>
                    </p>

                    <form onSubmit={scheduleAppointment}>

                        <div className="row g-3">

                            <div className="col-md-5">
                                <label className="form-label">
                                    Appointment Date
                                </label>

                                <input
                                    type="date"
                                    className="form-control"
                                    min={new Date().toISOString().split('T')[0]}
                                    value={appointment.date}
                                    onChange={(e) =>
                                        setAppointment({
                                            ...appointment,
                                            date: e.target.value
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div className="col-md-5">
                                <label className="form-label">
                                    Appointment Time
                                </label>

                                <input
                                    type="time"
                                    className="form-control"
                                    value={appointment.time}
                                    onChange={(e) =>
                                        setAppointment({
                                            ...appointment,
                                            time: e.target.value
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div className="col-md-2 d-flex align-items-end">
                                <button
                                    type="submit"
                                    className="btn btn-primary w-100"
                                    disabled={saving}
                                >
                                    {saving ? 'Saving...' : 'Confirm'}
                                </button>
                            </div>

                        </div>

                        <button
                            type="button"
                            className="btn btn-sm btn-link mt-2"
                            onClick={() => setAppointment({
                                caseReference: '',
                                date: '',
                                time: ''
                            })}
                        >
                            Cancel
                        </button>

                    </form>
                </div>
            )}

            {/* ASSIGNED CASES */}
            <div className="dashboard-panel">

                <div className="panel-heading">
                    <div>
                        <span className="section-label">
                            STUDENT SUPPORT
                        </span>
                        <h5>Case Records</h5>
                    </div>

                    <span className="panel-symbol">♡</span>
                </div>

                {cases.length > 0 ? (

                    <div className="resource-list">

                        {cases.map((item) => (

                            <div
                                className="resource-item counsellor-case-item"
                                key={item.case_reference}
                            >

                                <div className="resource-icon">
                                    ♡
                                </div>

                                <div className="resource-information">

                                    <h6>
                                        {item.category?.replaceAll('_', ' ')}
                                    </h6>

                                    <span>
                                        Reference: {item.case_reference}
                                    </span>

                                    <span className={getStatusClass(item.status)}>
                                        {item.status}
                                    </span>

                                    <p className="case-description">
                                        {item.description}
                                    </p>

                                    {item.appointment_date && (
                                        <span>
                                            Appointment: {item.appointment_date}
                                            {item.appointment_time
                                                ? ` at ${item.appointment_time}`
                                                : ''}
                                        </span>
                                    )}

                                    <div className="case-actions">

                                        {item.status !== 'COMPLETED' && (
                                            <>
                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => openAppointmentForm(item.case_reference)}
                                                    disabled={saving}
                                                >
                                                    ◷ Schedule Appointment
                                                </button>

                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => openEditForm(item)}
                                                    disabled={saving}
                                                >
                                                    Edit Case
                                                </button>

                                                <button
                                                    className="btn btn-sm btn-outline-success"
                                                    onClick={() => completeCase(item.case_reference)}
                                                    disabled={saving}
                                                >
                                                    ✓ Mark Completed
                                                </button>
                                            </>
                                        )}

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                ) : (

                    <div className="empty-state">
                        <span>♡</span>
                        <h6>No assigned cases yet.</h6>
                        <p>
                            New student support cases assigned to you
                            will appear here.
                        </p>
                    </div>

                )}

            </div>

            {/* PRIVACY REMINDER */}
            <div className="dashboard-panel mt-4">
                <div className="wellness-insight">
                    <div className="insight-icon">🔒</div>

                    <div>
                        <h5>Protect Student Privacy</h5>
                        <p>
                            Handle counselling information responsibly.
                            Students' private journal entries remain private
                            and are not automatically shared with counsellors.
                        </p>
                    </div>
                </div>
            </div>

        </div>
    );
}