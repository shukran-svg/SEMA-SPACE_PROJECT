import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Journal() {
    const [entries, setEntries] = useState([]);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const load = async () => {
        try {
            const response = await api.get('/journal/');
            setEntries(response.data.entries || []);
        } catch (err) {
            setError('Unable to load your journal entries.');
        }
    };

    useEffect(() => {
        load();
    }, []);

    const create = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage('');
        setError('');

        try {
            await api.post('/journal/', { title, content });

            setTitle('');
            setContent('');
            setMessage('Your journal entry has been saved successfully. 💙');

            await load();
        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to save your entry. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const del = async (id) => {
        if (!window.confirm('Are you sure you want to delete this journal entry?')) {
            return;
        }

        try {
            await api.delete(`/journal/${id}/`);

            setEntries(previous => previous.filter(entry => entry.id !== id));
            setMessage('Journal entry deleted.');
            setError('');
        } catch (err) {
            setError('Unable to delete this entry.');
        }
    };

    return (
        <div className="journal-page">

            <div className="journal-heading">
                <span className="journal-eyebrow">YOUR PERSONAL SPACE</span>
                <h2>My Private Journal</h2>
                <p>
                    Sometimes, writing down your thoughts is the first
                    step towards understanding how you feel.
                </p>
            </div>

            <div className="journal-privacy">
                <span>🔒</span>
                <div>
                    <strong>Your thoughts are private</strong>
                    <p>
                        Your journal entries belong to you.
                        They are not automatically shared with counsellors.
                    </p>
                </div>
            </div>

            {message && (
                <div className="journal-success">{message}</div>
            )}

            {error && (
                <div className="journal-error">{error}</div>
            )}

            <form onSubmit={create} className="journal-editor">

                <div className="journal-editor-heading">
                    <span>✍️</span>
                    <div>
                        <h3>What's on your mind?</h3>
                        <p>Take your time. There is no right or wrong way to express yourself.</p>
                    </div>
                </div>

                <label htmlFor="journal-title">Entry title</label>

                <input
                    id="journal-title"
                    type="text"
                    className="journal-title-input"
                    placeholder="Give your thoughts a title..."
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    required
                />

                <label htmlFor="journal-content">Your thoughts</label>

                <textarea
                    id="journal-content"
                    className="journal-content-input"
                    placeholder="Start writing here... How was your day? What made you happy? Is something bothering you?"
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    required
                />

                <div className="journal-editor-footer">
                    <span>{content.length} characters</span>

                    <button
                        type="submit"
                        className="journal-save-button"
                        disabled={loading}
                    >
                        {loading ? 'Saving...' : 'Save Journal Entry →'}
                    </button>
                </div>

            </form>

            <div className="journal-entries-section">

                <div className="journal-list-heading">
                    <div>
                        <span className="journal-eyebrow">YOUR REFLECTIONS</span>
                        <h3>Previous Entries</h3>
                    </div>

                    <span className="journal-count">
                        {entries.length} entries
                    </span>
                </div>

                {entries.length === 0 ? (

                    <div className="journal-empty">
                        <span>📖</span>
                        <h4>Your story starts here</h4>
                        <p>
                            Your saved journal entries will appear here.
                            Start with a small reflection today.
                        </p>
                    </div>

                ) : (

                    <div className="journal-entry-list">

                        {entries.map(entry => (

                            <div className="journal-entry-card" key={entry.id}>

                                <div className="journal-entry-top">
                                    <div className="journal-entry-icon">
                                        📖
                                    </div>

                                    <div className="journal-entry-info">
                                        <h4>{entry.title}</h4>
                                        <small>
                                            {new Date(entry.created_at).toLocaleString()}
                                        </small>
                                    </div>

                                    <button
                                        type="button"
                                        className="journal-delete-button"
                                        onClick={() => del(entry.id)}
                                    >
                                        Delete
                                    </button>
                                </div>

                                <p className="journal-entry-content">
                                    {entry.content}
                                </p>

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </div>
    );
}