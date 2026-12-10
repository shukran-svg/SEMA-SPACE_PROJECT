import { useEffect, useState } from 'react';
import api from '../../api/axios';

const MOODS = [
    { value: 'VERY LOW', emoji: '😔', label: 'Very Low', description: 'Having a difficult day' },
    { value: 'LOW', emoji: '😟', label: 'Low', description: 'Not feeling great' },
    { value: 'NEUTRAL', emoji: '😐', label: 'Okay', description: 'Just an ordinary day' },
    { value: 'GOOD', emoji: '😊', label: 'Good', description: 'Feeling positive' },
    { value: 'VERY GOOD', emoji: '😄', label: 'Very Good', description: 'Feeling wonderful' }
];

const STRESS_LABELS = {
    1: 'Very relaxed',
    2: 'A little stressed',
    3: 'Moderately stressed',
    4: 'Very stressed',
    5: 'Extremely stressed'
};

export default function Checkins() {
    const [checkins, setCheckins] = useState([]);
    const [mood, setMood] = useState('NEUTRAL');
    const [stress, setStress] = useState(3);
    const [msg, setMsg] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const load = async () => {
        try {
            const response = await api.get('/wellness/checkins/');
            setCheckins(response.data.checkins || []);
        } catch (err) {
            setError('Unable to load your check-in history.');
        }
    };

    useEffect(() => {
        load();
    }, []);

    const submit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMsg('');
        setError('');

        try {
            await api.post('/wellness/checkins/', {
                mood,
                stress_level: Number(stress)
            });

            setMsg('Your wellness check-in has been saved successfully! 💙');
            await load();
        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Something went wrong. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const del = async (id) => {
        if (!window.confirm('Are you sure you want to delete this check-in?')) {
            return;
        }

        try {
            await api.delete(`/wellness/checkins/${id}/`);
            setCheckins(previous => previous.filter(c => c.id !== id));
        } catch (err) {
            setError('Unable to delete this check-in.');
        }
    };

    const selectedMood = MOODS.find(m => m.value === mood);

    return (
        <div className="checkin-page">

            <div className="checkin-heading">
                <span className="checkin-eyebrow">YOUR WELLNESS JOURNEY</span>
                <h2>How are you feeling today?</h2>
                <p>Take a moment for yourself. Your feelings matter.</p>
            </div>

            {msg && (
                <div className="checkin-success">
                    {msg}
                </div>
            )}

            {error && (
                <div className="checkin-error">
                    {error}
                </div>
            )}

            <form onSubmit={submit} className="checkin-form">

                <div className="checkin-section">
                    <h4>01. Choose your mood</h4>
                    <p>Select the option that best describes how you feel.</p>

                    <div className="mood-options">
                        {MOODS.map(item => (
                            <button
                                type="button"
                                key={item.value}
                                className={`mood-option ${mood === item.value ? 'selected' : ''}`}
                                onClick={() => setMood(item.value)}
                            >
                                <span className="mood-emoji">
                                    {item.emoji}
                                </span>

                                <strong>{item.label}</strong>

                                <small>{item.description}</small>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="checkin-section stress-section">
                    <h4>02. How stressed are you?</h4>
                    <p>Move the slider to indicate your current stress level.</p>

                    <div className="stress-number">
                        <span>{stress}</span>
                        <div>
                            <strong>{STRESS_LABELS[stress]}</strong>
                            <small>Stress level out of 5</small>
                        </div>
                    </div>

                    <input
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        value={stress}
                        onChange={e => setStress(Number(e.target.value))}
                        className="checkin-range"
                    />

                    <div className="stress-scale">
                        <span>1 - Relaxed</span>
                        <span>5 - Extremely stressed</span>
                    </div>
                </div>

                <div className="checkin-summary">
                    <div>
                        <span>YOUR CHECK-IN SUMMARY</span>
                        <h4>{selectedMood.emoji} {selectedMood.label}</h4>
                        <p>Stress level: {stress}/5</p>
                    </div>
                </div>

                <button
                    type="submit"
                    className="checkin-submit"
                    disabled={loading}
                >
                    {loading ? 'Saving...' : 'Save My Check-in →'}
                </button>

            </form>

            <div className="checkin-history">
                <div className="history-heading">
                    <div>
                        <span className="checkin-eyebrow">YOUR RECORDS</span>
                        <h3>Recent Check-ins</h3>
                    </div>

                    <span className="history-count">
                        {checkins.length} records
                    </span>
                </div>

                {checkins.length === 0 ? (
                    <div className="checkin-empty">
                        <span>🌱</span>
                        <h4>Your journey starts here</h4>
                        <p>Your saved wellness check-ins will appear here.</p>
                    </div>
                ) : (
                    <div className="checkin-history-list">
                        {checkins.map(c => {
                            const item = MOODS.find(m => m.value === c.mood);

                            return (
                                <div className="checkin-history-item" key={c.id}>
                                    <div className="history-mood-emoji">
                                        {item?.emoji || '💙'}
                                    </div>

                                    <div className="history-details">
                                        <strong>{item?.label || c.mood}</strong>
                                        <span>
                                            Stress level: {c.stress_level}/5
                                        </span>
                                        <small>
                                            {new Date(c.created_at).toLocaleString()}
                                        </small>
                                    </div>

                                    <button
                                        type="button"
                                        className="history-delete"
                                        onClick={() => del(c.id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

        </div>
    );
}