import { useEffect, useState } from 'react';
import api from '../../api/axios';

const MOODS = {
    'VERY LOW': { emoji: '😔', label: 'Very Low' },
    'LOW': { emoji: '😟', label: 'Low' },
    'NEUTRAL': { emoji: '😐', label: 'Okay' },
    'GOOD': { emoji: '😊', label: 'Good' },
    'VERY GOOD': { emoji: '😄', label: 'Very Good' }
};

export default function Progress() {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadProgress = async () => {
            try {
                const response = await api.get('/wellness/progress/');
                setData(response.data);
            } catch (err) {
                setError('Unable to load your wellness progress. Please try again.');
            }
        };

        loadProgress();
    }, []);

    if (error) {
        return <div className="progress-error">{error}</div>;
    }

    if (!data) {
        return <div className="progress-loading">Loading your wellness progress...</div>;
    }

    const records = data.progress || [];
    const average = Number(data.average_stress);
    const validAverage = Number.isFinite(average);

    let insight = 'Keep checking in with yourself. Every check-in helps you understand your wellness patterns.';

    if (validAverage && average <= 2) {
        insight = 'Your average stress level is relatively low. Keep making time for activities that help you feel relaxed.';
    } else if (validAverage && average <= 3.5) {
        insight = 'Your stress levels are moderate. Remember to take breaks and make time for yourself.';
    } else if (validAverage) {
        insight = 'Your recent stress levels are relatively high. Consider taking time to rest and reaching out for support if you need it.';
    }

    return (
        <div className="progress-page">

            <div className="progress-heading">
                <span className="progress-eyebrow">YOUR WELLNESS JOURNEY</span>
                <h2>Your Progress</h2>
                <p>Understand your moods and stress patterns over the last 7 days.</p>
            </div>

            <div className="progress-stats">

                <div className="progress-stat-card">
                    <div className="progress-stat-icon blue">📅</div>
                    <span>Total Check-ins</span>
                    <h3>{data.total_checkins ?? 0}</h3>
                    <small>During the last 7 days</small>
                </div>

                <div className="progress-stat-card">
                    <div className="progress-stat-icon green">💙</div>
                    <span>Average Stress</span>
                    <h3>{validAverage ? `${average.toFixed(1)}/5` : 'N/A'}</h3>
                    <small>Your average stress level</small>
                </div>

                <div className="progress-stat-card">
                    <div className="progress-stat-icon orange">📈</div>
                    <span>Highest Stress</span>
                    <h3>{data.highest_stress ?? 'N/A'}</h3>
                    <small>Highest recorded level</small>
                </div>

                <div className="progress-stat-card">
                    <div className="progress-stat-icon pink">🌱</div>
                    <span>Lowest Stress</span>
                    <h3>{data.lowest_stress ?? 'N/A'}</h3>
                    <small>Lowest recorded level</small>
                </div>

            </div>

            <div className="progress-chart-card">

                <div className="progress-card-heading">
                    <div>
                        <span className="progress-eyebrow">YOUR DAILY RECORDS</span>
                        <h3>Wellness History</h3>
                    </div>
                    <span className="progress-period">Last 7 days</span>
                </div>

                {records.length === 0 ? (
                    <div className="progress-empty">
                        <span>🌿</span>
                        <h4>No progress records yet</h4>
                        <p>Complete a wellness check-in to start tracking your progress.</p>
                    </div>
                ) : (
                    <div className="progress-records">

                        {records.map((record) => {
                            const mood = MOODS[record.mood] || {
                                emoji: '💙',
                                label: record.mood
                            };

                            const stressValue = Number(record.stress_level);
                            const barHeight = Number.isFinite(stressValue)
                                ? Math.max(0, Math.min(100, stressValue * 20))
                                : 0;

                            return (
                                <div className="progress-record" key={record.id}>

                                    <div className="progress-record-date">
                                        {new Date(record.date).toLocaleDateString(
                                            undefined,
                                            { day: 'numeric', month: 'short' }
                                        )}
                                    </div>

                                    <div className="progress-record-mood">
                                        <span>{mood.emoji}</span>
                                        <strong>{mood.label}</strong>
                                    </div>

                                    <div className="progress-stress-chart">
                                        <div className="progress-bar-track">
                                            <div
                                                className="progress-bar-fill"
                                                style={{ height: `${barHeight}%` }}
                                            />
                                        </div>
                                        <strong>{record.stress_level}/5</strong>
                                    </div>

                                    <span className="progress-stress-label">
                                        Stress
                                    </span>

                                </div>
                            );
                        })}

                    </div>
                )}

                <div className="progress-legend">
                    <span><i className="legend-blue"></i> Stress level</span>
                    <span>1 = Low · 5 = High</span>
                </div>

            </div>

            <div className="progress-insight">
                <div className="insight-symbol">💡</div>
                <div>
                    <span>WELLNESS INSIGHT</span>
                    <h4>A little reflection goes a long way.</h4>
                    <p>{insight}</p>
                    <small>
                        This is a general reflection based on your recorded check-ins,
                        not a medical assessment.
                    </small>
                </div>
            </div>

        </div>
    );
}