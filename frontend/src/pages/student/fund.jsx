import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function Fund() {
    const { user } = useAuth();
    const isStudent = user?.role === 'STUDENT';
    const isAdmin = user?.role === 'ADMIN';

    const [overview, setOverview] = useState({
        total_contributions: 0,
        total_disbursed: 0,
        available_balance: 0,
        currency: 'KES'
    });

    const [applications, setApplications] = useState([]);
    const [donations, setDonations] = useState([]);

    // Student support application states
    const [supportType, setSupportType] = useState('COUNSELLING');
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');

    // M-Pesa donation states
    const [phoneNumber, setPhoneNumber] = useState('');
    const [donationAmount, setDonationAmount] = useState('');
    const [donating, setDonating] = useState(false);
    const [donationMessage, setDonationMessage] = useState('');
    const [donationError, setDonationError] = useState('');

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Load information according to the user's role
    const loadFundData = async () => {
        try {
            const requests = [
                api.get('/fund/my-donations/')
            ];

            if (isAdmin) {
                requests.push(api.get('/fund/overview/'));
            }

            if (isStudent) {
                requests.push(api.get('/fund/my-applications/'));
            }

            const responses = await Promise.all(requests);

            let index = 0;

            setDonations(responses[index++].data.donations || []);

            if (isAdmin) {
                setOverview(responses[index++].data);
            }

            if (isStudent) {
                setApplications(
                    responses[index].data.applications || []
                );
            }

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to load fund information. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadFundData();
    }, []);

    // Student submits wellness support application
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage('');
        setError('');

        if (!amount || Number(amount) <= 0) {
            setError('Please enter a valid amount.');
            return;
        }

        if (reason.trim().length < 20) {
            setError(
                'Please explain your request in at least 20 characters.'
            );
            return;
        }

        setSubmitting(true);

        try {
            const response = await api.post('/fund/apply/', {
                support_type: supportType,
                amount_requested: amount,
                reason: reason.trim()
            });

            setMessage(response.data.message);
            setAmount('');
            setReason('');

            await loadFundData();

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to submit your application. Please try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    // All authenticated roles can donate
    const handleDonate = async (e) => {
        e.preventDefault();

        setDonationMessage('');
        setDonationError('');

        if (!donationAmount || Number(donationAmount) < 1) {
            setDonationError('Please enter a valid donation amount.');
            return;
        }

        if (
            !Number.isInteger(Number(donationAmount)) ||
            Number(donationAmount) > 100000
        ) {
            setDonationError(
                'Enter a whole-number amount between KES 1 and KES 100,000.'
            );
            return;
        }

        if (!phoneNumber.trim()) {
            setDonationError('Please enter your M-Pesa phone number.');
            return;
        }

        setDonating(true);

        try {
            const response = await api.post('/fund/donate/', {
                phone_number: phoneNumber.trim(),
                amount: donationAmount
            });

            setDonationMessage(
                response.data.message ||
                'Payment request sent. Check your phone for the M-Pesa prompt.'
            );

            setDonationAmount('');

            await loadFundData();

        } catch (err) {
            setDonationError(
                err.response?.data?.error ||
                'Unable to initiate M-Pesa payment. Please try again.'
            );
        } finally {
            setDonating(false);
        }
    };

    if (loading) {
        return (
            <div className="fund-page">
                Loading Wellness Support Fund...
            </div>
        );
    }

    return (
        <div className="fund-page">

            {/* Header */}
            <div className="fund-header">
                <span className="fund-eyebrow">
                    SEMASPACE · GIVE AND RECEIVE SUPPORT
                </span>

                <h1>Wellness Support Fund 💙</h1>

                <p>
                    A community-supported fund helping students access
                    approved wellness services and programmes.
                </p>
            </div>

            {/* Admin-only Fund Statistics */}
            {isAdmin && (
                <div className="fund-stats">

                    <div className="fund-stat-card">
                        <span>Total Contributions</span>
                        <h2>
                            KES {Number(
                                overview.total_contributions
                            ).toLocaleString()}
                        </h2>
                    </div>

                    <div className="fund-stat-card">
                        <span>Support Distributed</span>
                        <h2>
                            KES {Number(
                                overview.total_disbursed
                            ).toLocaleString()}
                        </h2>
                    </div>

                    <div className="fund-stat-card">
                        <span>Available Balance</span>
                        <h2>
                            KES {Number(
                                overview.available_balance
                            ).toLocaleString()}
                        </h2>
                    </div>

                </div>
            )}

            <div className="fund-content">

                {/* M-Pesa Donation Section */}
                <section className="fund-application-section">

                    <h2>Support Student Wellness 💙</h2>

                    <p>
                        Your contribution helps students access wellness
                        programmes and approved support services.
                    </p>

                    {donationMessage && (
                        <div className="fund-success">
                            {donationMessage}
                        </div>
                    )}

                    {donationError && (
                        <div className="fund-error">
                            {donationError}
                        </div>
                    )}

                    <form onSubmit={handleDonate} className="fund-form">

                        <label>M-Pesa Phone Number</label>

                        <input
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="2547XXXXXXXX"
                            required
                        />

                        <small>
                            Enter your Kenyan phone number.
                        </small>

                        <label>Donation Amount (KES)</label>

                        <input
                            type="number"
                            min="1"
                            max="100000"
                            step="1"
                            value={donationAmount}
                            onChange={(e) => setDonationAmount(e.target.value)}
                            placeholder="Enter donation amount"
                            required
                        />

                        <button type="submit" disabled={donating}>
                            {donating
                                ? 'Sending Request...'
                                : 'Donate with M-Pesa'}
                        </button>

                    </form>

                    <small>
                        🔒 Payments are processed through Safaricom Daraja.
                        Your donation is recorded after payment verification.
                    </small>

                </section>

                {/* Student-only Support Application */}
                {isStudent && (
                    <section className="fund-application-section">

                        <h2>Request Wellness Assistance</h2>

                        <p>
                            If you need assistance accessing approved wellness
                            support, you can submit a private application.
                        </p>

                        {message && (
                            <div className="fund-success">
                                {message}
                            </div>
                        )}

                        {error && (
                            <div className="fund-error">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="fund-form">

                            <label>Type of Support</label>

                            <select
                                value={supportType}
                                onChange={(e) => setSupportType(e.target.value)}
                            >
                                <option value="COUNSELLING">
                                    Professional Counselling
                                </option>

                                <option value="WELLNESS">
                                    Wellness Programmes
                                </option>

                                <option value="OTHER">
                                    Other Approved Support
                                </option>
                            </select>

                            <label>Amount Requested (KES)</label>

                            <input
                                type="number"
                                min="1"
                                max="100000"
                                step="0.01"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="Enter amount requested"
                                required
                            />

                            <label>Explain Your Request</label>

                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Briefly explain the support you are requesting..."
                                rows="5"
                                required
                            />

                            <small>
                                Your application is private and accessible
                                only to authorised fund administrators.
                            </small>

                            <button type="submit" disabled={submitting}>
                                {submitting
                                    ? 'Submitting...'
                                    : 'Submit Application'}
                            </button>

                        </form>

                    </section>
                )}

                {/* Donation History for All Roles */}
                <section className="fund-history-section">

                    <h2>My Donation History 💙</h2>

                    <p>
                        Track your contributions to the SemaSpace Wellness Support Fund.
                    </p>

                    {donations.length === 0 ? (
                        <p>You haven't made any donations yet.</p>
                    ) : (
                        <div className="fund-donation-list">

                            {donations.map((donation) => (
                                <div
                                    className="fund-application-card"
                                    key={donation.id}
                                >

                                    <h3>
                                        KES {Number(
                                            donation.amount
                                        ).toLocaleString()}
                                    </h3>

                                    <p>
                                        Reference: {donation.payment_reference}
                                    </p>

                                    <p>
                                        M-Pesa Receipt: {
                                            donation.mpesa_receipt_number ||
                                            'Not available yet'
                                        }
                                    </p>

                                    <span className={`fund-status ${donation.status.toLowerCase()}`}>
                                        {donation.status}
                                    </span>

                                    <small>
                                        Date: {
                                            new Date(
                                                donation.created_at
                                            ).toLocaleDateString()
                                        }
                                    </small>

                                </div>
                            ))}

                        </div>
                    )}

                </section>

                {/* Student-only Application History */}
                {isStudent && (
                    <section className="fund-history-section">

                        <h2>My Applications</h2>

                        {applications.length === 0 ? (
                            <p>
                                You haven't submitted any support applications yet.
                            </p>
                        ) : (
                            applications.map((application) => (
                                <div
                                    className="fund-application-card"
                                    key={application.id}
                                >

                                    <h3>
                                        {application.support_type.replace('_', ' ')}
                                    </h3>

                                    <p>
                                        Requested: KES{' '}
                                        {Number(
                                            application.amount_requested
                                        ).toLocaleString()}
                                    </p>

                                    <span className={`fund-status ${application.status.toLowerCase()}`}>
                                        {application.status}
                                    </span>

                                    <small>
                                        Submitted: {
                                            new Date(
                                                application.created_at
                                            ).toLocaleDateString()
                                        }
                                    </small>

                                </div>
                            ))
                        )}

                    </section>
                )}

            </div>

            {/* Student Privacy Note */}
            {isStudent && (
                <div className="fund-privacy-note">
                    🔒 Your application details are private. They are not shared
                    with counsellors or other students.
                </div>
            )}

        </div>
    );
}