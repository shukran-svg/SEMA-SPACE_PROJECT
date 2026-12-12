import { useEffect, useState } from 'react';
import api from '../../api/axios';

const CATS = [
    { value: 'ACADEMIC', label: 'Academic Support', emoji: '📚', description: 'Studies, exams and academic pressure' },
    { value: 'PERSONAL', label: 'Personal Challenges', emoji: '🌱', description: 'Personal matters and life challenges' },
    { value: 'EMOTIONAL', label: 'Emotional Wellbeing', emoji: '💙', description: 'Stress, anxiety and emotional support' },
    { value: 'RELATIONSHIPS', label: 'Relationships', emoji: '🤝', description: 'Friendships and relationship concerns' },
    { value: 'OTHER', label: 'Other Support', emoji: '💬', description: 'Anything else you would like to discuss' }
];

export default function CounsellingStudent() {
    const [requests, setRequests] = useState([]);
    const [category, setCategory] = useState('ACADEMIC');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const load = async () => {
        try {
            const response = await api.get('/counselling/');
            setRequests(response.data.requests || []);
        } catch (err) {
            setError('Unable to load your counselling requests.');
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const submit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage('');
        setError('');

        try {
            await api.post('/counselling/', {
                category,
                description
            });

            setDescription('');
            setMessage('Your counselling request has been submitted successfully. 💙');

            await load();
        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to submit your request. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const getStatusClass = (status) => {
        const value = status?.toUpperCase();

        if (value === 'COMPLETED') return 'status-completed';
        if (value === 'SCHEDULED') return 'status-scheduled';
        if (value === 'ASSIGNED') return 'status-assigned';

        return 'status-pending';
    };

    const selectedCategory = CATS.find(c => c.value === category);

    return (
        <div className="counselling-page">

            <div className="counselling-heading">
                <span className="counselling-eyebrow">WE ARE HERE TO SUPPORT YOU</span>
                <h2>You don't have to figure it all out alone.</h2>
                <p>
                    Reaching out is a positive step. Request support
                    from a counsellor whenever you feel you need it.
                </p>
            </div>

            <div className="counselling-welcome">
                <div className="counselling-welcome-icon">💙</div>
                <div>
                    <h4>Your wellbeing matters.</h4>
                    <p>
                        Everyone experiences challenges. You deserve
                        a supportive space where you can talk about yours.
                    </p>
                </div>
            </div>

            {message && (
                <div className="counselling-success">{message}</div>
            )}

            {error && (
                <div className="counselling-error">{error}</div>
            )}

            <form onSubmit={submit} className="counselling-form">

                <div className="counselling-form-heading">
                    <span className="counselling-eyebrow">REQUEST SUPPORT</span>
                    <h3>How can we support you?</h3>
                    <p>Select the area where you would like assistance.</p>
                </div>

                <div className="counselling-category-grid">
                    {CATS.map(item => (
                        <button
                            type="button"
                            key={item.value}
                            className={`counselling-category ${category === item.value ? 'selected' : ''}`}
                            onClick={() => setCategory(item.value)}
                        >
                            <span>{item.emoji}</span>
                            <strong>{item.label}</strong>
                            <small>{item.description}</small>
                        </button>
                    ))}
                </div>

                <div className="counselling-selected">
                    <span>Selected category:</span>
                    <strong>
                        {selectedCategory?.emoji} {selectedCategory?.label}
                    </strong>
                </div>

                <label htmlFor="counselling-description">
                    Tell us a little about what you need support with
                </label>

                <textarea
                    id="counselling-description"
                    className="counselling-textarea"
                    placeholder="Share what you feel comfortable discussing. You don't have to explain everything at once..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    required
                />

                <div className="counselling-form-footer">
                    <small>Share only what you feel comfortable sharing.</small>

                    <button
                        type="submit"
                        className="counselling-submit"
                        disabled={loading}
                    >
                        {loading ? 'Submitting...' : 'Submit Request →'}
                    </button>
                </div>

            </form>

            <div className="counselling-requests">

                <div className="counselling-requests-heading">
                    <div>
                        <span className="counselling-eyebrow">YOUR SUPPORT JOURNEY</span>
                        <h3>My Counselling Requests</h3>
                    </div>

                    <span className="counselling-count">
                        {requests.length} requests
                    </span>
                </div>

                {fetching ? (

                    <div className="counselling-empty">
                        Loading your requests...
                    </div>

                ) : requests.length === 0 ? (

                    <div className="counselling-empty">
                        <span>🌷</span>
                        <h4>No requests yet</h4>
                        <p>
                            When you submit a counselling request,
                            you will be able to track its progress here.
                        </p>
                    </div>

                ) : (

                    <div className="counselling-request-list">

                        {requests.map(request => {
                            const cat = CATS.find(
                                item => item.value === request.category
                            );

                            return (
                                <div
                                    className="counselling-request-card"
                                    key={request.case_reference}
                                >

                                    <div className="request-card-top">

                                        <div className="request-category-icon">
                                            {cat?.emoji || '💬'}
                                        </div>

                                        <div className="request-card-info">
                                            <h4>{cat?.label || request.category}</h4>
                                            <small>
                                                Case reference: {request.case_reference}
                                            </small>
                                        </div>

                                        <span className={`request-status ${getStatusClass(request.status)}`}>
                                            {request.status}
                                        </span>

                                    </div>

                                    {request.status === 'REJECTED' && request.rejection_reason && (
                                        <div className="request-appointment">
                                            <span>×</span>
                                            <div>
                                                <strong>Request rejected</strong>
                                                <p>{request.rejection_reason}</p>
                                            </div>
                                        </div>
                                    )}

                                    {request.appointment_date && (
                                        <div className="request-appointment">
                                            <span>📅</span>
                                            <div>
                                                <strong>Appointment scheduled</strong>
                                                <p>
                                                    {request.appointment_date}
                                                    {request.appointment_time
                                                        ? ` at ${request.appointment_time}`
                                                        : ''}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                </div>
                            );
                        })}

                    </div>

                )}

            </div>

        </div>
    );
}