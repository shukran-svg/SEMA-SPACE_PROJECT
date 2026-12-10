import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import api from '../../api/axios';

export default function Dashboard() {
    const [checkins, setCheckins] = useState([]);
    const [progress, setProgress] = useState(null);
    const [resources, setResources] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState([]);

    useEffect(() => {
        const loadDashboard = async () => {
            const problems = [];

            try {
                const results = await Promise.allSettled([
                    api.get('/wellness/checkins/'),
                    api.get('/wellness/progress/'),
                    api.get('/resources/'),
                    api.get('/counselling/'),
                ]);

                if (results[0].status === 'fulfilled') {
                    setCheckins(results[0].value.data.checkins || []);
                } else {
                    problems.push('Wellness check-ins could not be loaded.');
                }

                if (results[1].status === 'fulfilled') {
                    setProgress(results[1].value.data);
                } else {
                    problems.push('Wellness progress could not be loaded.');
                }

                if (results[2].status === 'fulfilled') {
                    setResources(
                        (results[2].value.data.resources || []).slice(0, 4)
                    );
                } else {
                    problems.push('Resources could not be loaded.');
                }

                if (results[3].status === 'fulfilled') {
                    setRequests(results[3].value.data.requests || []);
                } else {
                    problems.push('Counselling information could not be loaded.');
                }
            } catch (error) {
                problems.push('Something went wrong while loading your dashboard.');
            }

            setErrors(problems);
            setLoading(false);
        };

        loadDashboard();
    }, []);

    const latest = checkins[0];

    const averageStress = progress?.average_stress;
    const stressPercentage =
        averageStress != null
            ? Math.min((Number(averageStress) / 5) * 100, 100)
            : 0;

    const pendingRequests = requests.filter(
        (request) => request.status === 'PENDING'
    ).length;
    // Use the latest seven actual check-ins for the trend chart.
    const trendCheckins = checkins.slice(0, 7).reverse();

// Generate a supportive suggestion from the latest recorded check-in.
    const getWellnessSuggestion = () => {
        if (!latest) {
            return {
                title: 'Start your wellness journey',
                message: 'Record your first mood check-in to begin understanding your wellbeing.',
                action: 'Create a mood check-in.',
            };
        }

        const stress = Number(latest.stress_level);
        const mood = latest.mood;

        if (stress >= 4 || mood === 'TERRIBLE' || mood === 'BAD') {
            return {
                title: 'Give yourself some breathing room',
                message: 'Your latest check-in suggests you may be having a difficult moment. Consider taking a short break, practising slow breathing, or reaching out to someone you trust.',
                action: 'You can also request support from a counsellor.',
            };
        }

        if (stress === 3 || mood === 'NEUTRAL') {
            return {
                title: 'Make time for yourself',
                message: 'A little time for rest and activities you enjoy can support your wellbeing. Keep checking in with yourself.',
                action: 'Try recording another check-in tomorrow.',
            };
        }

        return {
            title: 'Keep nurturing your wellbeing',
            message: 'Your latest check-in looks encouraging. Continue practising the habits that help you feel balanced.',
            action: 'Celebrate the small steps you are taking.',
        };
    };

    const wellnessSuggestion = getWellnessSuggestion();


    const getStressLabel = (value) => {
        if (value == null) return 'Not available';

        if (value <= 2) return 'Low stress';
        if (value <= 4) return 'Moderate stress';
        return 'High stress';
    };

    const getMoodEmoji = (mood) => {
        const moods = {
            GREAT: '😄',
            GOOD: '😊',
            NEUTRAL: '😐',
            BAD: '😔',
            TERRIBLE: '😢',
        };

        return moods[mood] || '💙';
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner-border text-info" role="status"></div>
                <p>Initializing your wellness dashboard...</p>
            </div>
        );
    }

    return (
        <div className="student-dashboard">

            {/* PAGE HEADING */}
            <div className="dashboard-heading">
                <div>
          <span className="dashboard-eyebrow">
            SEMASPACE_WELLNESS COMMAND CENTRE
          </span>

                    <h2>Your Wellness Overview</h2>

                    <p>
                        Every small step matters. Take a moment to check in with yourself.
                    </p>
                </div>

                <div className="dashboard-status">
                    <span className="status-dot"></span>
                    SYSTEM ONLINE
                </div>
            </div>

            {/* ERROR MESSAGE */}
            {errors.length > 0 && (
                <div className="alert alert-warning">
                    {errors.map((error, index) => (
                        <div key={index}>{error}</div>
                    ))}
                </div>
            )}

            {/* WELCOME BANNER */}
            <div className="wellness-hero">
                <div className="hero-content">
                    <span className="hero-tag">YOUR PERSONAL WELLNESS SPACE</span>

                    <h2>
                        Your wellbeing is your <span>greatest strength.</span>
                    </h2>

                    <p>
                        Monitor your emotions, understand your progress, and build
                        healthier habits one day at a time.
                    </p>

                    <Link to="/student/checkins" className="hero-button">
                        + Record Today's Mood
                    </Link>
                </div>

                <div className="hero-visual">
                    <div className="neural-circle">
                        <div className="neural-inner">
                            <span>✦</span>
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
                    <h4>Your wellness statistics</h4>
                </div>
            </div>

            <div className="row g-3 dashboard-stats">

                <div className="col-md-6 col-xl-3">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon blue-icon">♡</div>
                        <span>Total Check-ins</span>
                        <h2>{checkins.length}</h2>
                        <small>Your recorded wellness moments</small>
                    </div>
                </div>

                <div className="col-md-6 col-xl-3">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon purple-icon">⌁</div>
                        <span>Average Stress</span>
                        <h2>
                            {averageStress != null
                                ? Number(averageStress).toFixed(1)
                                : '--'}
                            <small> / 5</small>
                        </h2>
                        <small>Last seven days</small>
                    </div>
                </div>

                <div className="col-md-6 col-xl-3">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon cyan-icon">☏</div>
                        <span>Counselling Requests</span>
                        <h2>{requests.length}</h2>
                        <small>Total submitted requests</small>
                    </div>
                </div>

                <div className="col-md-6 col-xl-3">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon green-icon">◷</div>
                        <span>Pending Requests</span>
                        <h2>{pendingRequests}</h2>
                        <small>Awaiting assignment</small>
                    </div>
                </div>

            </div>


            {/* WELLNESS INTELLIGENCE */}
            <div className="dashboard-panel mt-4 mb-3">
                <div className="panel-heading">
                    <div>
                        <span className="section-label">SEMASPACE INTELLIGENCE</span>
                        <h5>✨ Your Personal Wellness Insight</h5>
                    </div>
                    <span className="panel-symbol">✦</span>
                </div>

                <div className="wellness-insight">
                    <div className="insight-icon">✧</div>

                    <div>
                        <h5>{wellnessSuggestion.title}</h5>
                        <p>{wellnessSuggestion.message}</p>
                        <strong>{wellnessSuggestion.action}</strong>
                    </div>
                </div>

                <small className="insight-disclaimer">
                    Based on your latest recorded check-in. This is a supportive suggestion,
                    not a medical assessment.
                </small>
            </div>


            {/* MOOD AND STRESS TREND */}
            <div className="dashboard-panel mt-4">
                <div className="panel-heading">
                    <div>
                        <span className="section-label">WELLNESS MONITORING</span>
                        <h5>Your Mood & Stress Journey</h5>
                    </div>
                    <span className="panel-symbol">⌁</span>
                </div>

                {trendCheckins.length > 0 ? (
                    <>
                        <div className="trend-chart">
                            {trendCheckins.map((item, index) => {
                                const stress = Math.max(
                                    0,
                                    Math.min(Number(item.stress_level) || 0, 5)
                                );

                                return (
                                    <div className="trend-column" key={item.id || index}>
                                        <div className="trend-value">
                                            {stress}/5
                                        </div>

                                        <div className="trend-bar-container">
                                            <div
                                                className="trend-bar"
                                                style={{height: `${(stress / 5) * 100}%`}}
                                            ></div>
                                        </div>

                                        <span className="trend-mood">
                {getMoodEmoji(item.mood)}
              </span>

                                        <small>Check-in {index + 1}</small>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="trend-legend">
                            <span><i></i> Recorded stress level</span>
                            <span>Scale: 1–5</span>
                        </div>
                    </>
                ) : (
                    <div className="empty-state">
                        <h6>Your trend chart will appear here.</h6>
                        <p>Record your first wellness check-in to get started.</p>
                    </div>
                )}
            </div>

            {/* WELLNESS ANALYTICS */}
            <div className="row g-3 mt-2">

                <div className="col-lg-6">
                    <div className="dashboard-panel">
                        <div className="panel-heading">
                            <div>
                                <span className="section-label">LATEST ACTIVITY</span>
                                <h5>Your latest mood check-in</h5>
                            </div>
                            <span className="panel-symbol">♡</span>
                        </div>

                        {latest ? (
                            <div className="mood-result">
                                <div className="mood-emoji">
                                    {getMoodEmoji(latest.mood)}
                                </div>

                                <div>
                                    <h4>{latest.mood}</h4>
                                    <p>Your most recently recorded mood.</p>
                                </div>

                                <div className="mood-stress">
                                    <span>Stress level</span>
                                    <strong>{latest.stress_level}/5</strong>
                                </div>
                            </div>
                        ) : (
                            <div className="empty-state">
                                <span>✦</span>
                                <h6>Your wellness journey starts here.</h6>
                                <p>You haven't recorded a mood check-in yet.</p>
                                <Link to="/student/checkins">Create your first check-in →</Link>
                            </div>
                        )}
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="dashboard-panel">
                        <div className="panel-heading">
                            <div>
                                <span className="section-label">WELLNESS ANALYTICS</span>
                                <h5>Your stress overview</h5>
                            </div>
                            <span className="panel-symbol">⌁</span>
                        </div>

                        {averageStress != null ? (
                            <>
                                <div className="stress-overview">
                                    <div>
                                        <h2>{Number(averageStress).toFixed(1)}<small>/5</small></h2>
                                        <span>{getStressLabel(Number(averageStress))}</span>
                                    </div>

                                    <div className="stress-indicator">


                                        {Number(averageStress) <= 2
                                            ? 'LOW'
                                            : Number(averageStress) <= 4
                                                ? 'MODERATE'
                                                : 'HIGH'}
                                    </div>
                                </div>

                                <div className="stress-track">
                                    <div
                                        className="stress-fill"
                                        style={{width: `${stressPercentage}%`}}
                                    ></div>
                                </div>

                                <p className="panel-description">
                                    This overview reflects your recorded average stress
                                    during the last seven days.
                                </p>
                            </>
                        ) : (
                            <div className="empty-state">
                                <span>⌁</span>
                                <h6>Not enough information yet.</h6>
                                <p>Record wellness check-ins to view your stress overview.</p>
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* QUICK ACTIONS */}
            <div className="dashboard-section-heading mt-4">
                <div>
                    <span className="section-label">YOUR WELLNESS TOOLS</span>
                    <h4>Quick access</h4>
                </div>
            </div>

            <div className="row g-3">

                <div className="col-md-4">
                    <Link to="/student/checkins" className="quick-action-card">
                        <span className="quick-action-icon">♡</span>
                        <div>
                            <h6>Mood Check-in</h6>
                            <p>Record how you are feeling today.</p>
                        </div>
                        <span className="action-arrow">→</span>
                    </Link>
                </div>

                <div className="col-md-4">
                    <Link to="/student/journal" className="quick-action-card">
                        <span className="quick-action-icon">▤</span>
                        <div>
                            <h6>Private Journal</h6>
                            <p>Express your thoughts in your private space.</p>
                        </div>
                        <span className="action-arrow">→</span>
                    </Link>
                </div>

                <div className="col-md-4">
                    <Link to="/student/counselling" className="quick-action-card">
                        <span className="quick-action-icon">☏</span>
                        <div>
                            <h6>Get Support</h6>
                            <p>Connect with a counsellor when you need help.</p>
                        </div>
                        <span className="action-arrow">→</span>
                    </Link>
                </div>

            </div>

            {/* RESOURCES */}
            <div className="dashboard-section-heading mt-4">
                <div>
                    <span className="section-label">LEARN AND GROW</span>
                    <h4>Recommended resources</h4>
                </div>

                <Link to="/student/resources" className="view-all-link">
                    View all →
                </Link>
            </div>

            <div className="dashboard-panel resources-panel">

                {resources.length > 0 ? (
                    <div className="resource-list">
                        {resources.map((resource) => (
                            <div className="resource-item" key={resource.id}>
                                <div className="resource-icon">✧</div>

                                <div className="resource-information">
                                    <h6>{resource.title}</h6>
                                    <span>
                    {resource.category || 'Wellness Resource'}
                  </span>
                                </div>

                                <span className="resource-arrow">✦</span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <p>No published resources are available right now.</p>
                    </div>
                )}

            </div>

            {/* FOOTER MESSAGE */}
            <div className="dashboard-quote">
                <span>✦</span>
                <p>
                    You don't have to have everything figured out.
                    Take it one day at a time.
                </p>
                <span>✦</span>
            </div>

        </div>
    );
}