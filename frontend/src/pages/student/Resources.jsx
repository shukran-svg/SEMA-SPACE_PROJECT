import {useEffect, useState} from 'react';
import api from '../../api/axios';

const WELLNESS_CATEGORIES = [
    {
        id: 'ACADEMIC',
        title: 'Academic Wellness',
        icon: '📚',
        description: 'Manage academic pressure, study habits and time.',
    },
    {
        id: 'EMOTIONAL',
        title: 'Emotional Wellness',
        icon: '💙',
        description: 'Understand emotions and build healthy coping skills.',
    },
    {
        id: 'FINANCIAL',
        title: 'Financial Wellness',
        icon: '💰',
        description: 'Learn budgeting, saving and money management.',
    },
    {
        id: 'RELATIONSHIPS',
        title: 'Relationships',
        icon: '🤝',
        description: 'Build healthy relationships and communication.',
    },
    {
        id: 'SOCIAL',
        title: 'Social Wellness',
        icon: '🌱',
        description: 'Develop meaningful connections and belonging.',
    },
    {
        id: 'CAREER',
        title: 'Career Wellness',
        icon: '🎯',
        description: 'Explore career paths and prepare for your future.',
    },
];

const CATEGORY_ICONS = {
    ACADEMIC: '📚',
    PERSONAL: '🌱',
    EMOTIONAL: '💙',
    FINANCIAL: '💰',
    RELATIONSHIPS: '🤝',
    SOCIAL: '🌱',
    CAREER: '🎯',
    OTHER: '✨',
};

const RESOURCE_TYPES = [
    {id: 'ALL', title: 'All Resources', icon: '✨'},
    {id: 'READ', title: 'Read & Learn', icon: '📚'},
    {id: 'WATCH', title: 'Watch & Listen', icon: '🎧'},
    {id: 'PRACTICE', title: 'Practice', icon: '✍️'},
];

const RESOURCE_TYPE_LABELS = {
    READ: 'Read & Learn',
    WATCH: 'Watch & Listen',
    PRACTICE: 'Practice',
};


export default function Resources() {
    const [resources, setResources] = useState([]);
    const [q, setQ] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [selectedType, setSelectedType] = useState('ALL');
    const [selectedResource, setSelectedResource] = useState(null);

    useEffect(() => {
        const loadResources = async () => {
            try {
                const response = await api.get('/resources/');
                setResources(response.data.resources || []);
            } catch (err) {
                setError('Unable to load resources. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        loadResources();
    }, []);

    // Apply search, wellness category and resource type filters
    const filtered = resources.filter((resource) => {
        const search = q.toLowerCase();

        const matchesSearch =
            resource.title?.toLowerCase().includes(search) ||
            resource.category?.toLowerCase().includes(search) ||
            resource.description?.toLowerCase().includes(search);

        const matchesCategory =
            selectedCategory === 'ALL' ||
            resource.category === selectedCategory;

        const matchesType =
            selectedType === 'ALL' ||
            resource.resource_type === selectedType;

        return matchesSearch && matchesCategory && matchesType;
    });

    return (
        <div className="resources-page">

            {/* PAGE HEADING */}
            <div className="resources-heading">
                <div>
                    <span className="resources-eyebrow">
                        YOUR WELLNESS LIBRARY
                    </span>

                    <h1>Wellness Resources</h1>

                    <p>
                        Explore helpful information and guidance to support
                        your mental and emotional wellbeing.
                    </p>
                </div>

                <div className="resources-heading-icon">📖</div>
            </div>

            {/* WELLNESS CATEGORIES */}
            <div className="wellness-hub-intro">
                <h2>Explore Your Wellness</h2>

                <p>
                    Choose an area you'd like to understand, develop or improve.
                    Your wellness journey starts here.
                </p>
            </div>

            <div className="wellness-category-grid">

                <button
                    className={`wellness-category-card ${
                        selectedCategory === 'ALL' ? 'active' : ''
                    }`}
                    onClick={() => setSelectedCategory('ALL')}
                >
                    <span>✨</span>
                    <h3>All Areas</h3>
                    <p>Explore everything</p>
                </button>

                {WELLNESS_CATEGORIES.map((category) => (
                    <button
                        key={category.id}
                        className={`wellness-category-card ${
                            selectedCategory === category.id ? 'active' : ''
                        }`}
                        onClick={() => setSelectedCategory(category.id)}
                    >
                        <span>{category.icon}</span>
                        <h3>{category.title}</h3>
                        <p>{category.description}</p>
                    </button>
                ))}

            </div>

            {/* RESOURCE TYPES */}
            <div className="resource-types-section">

                <div className="wellness-hub-intro">
                    <h2>How Would You Like to Explore?</h2>

                    <p>
                        Learn through reading, discover audio and video content,
                        or try practical wellness activities.
                    </p>
                </div>

                <div className="resource-type-tabs">

                    {RESOURCE_TYPES.map((type) => (
                        <button
                            key={type.id}
                            className={`resource-type-tab ${
                                selectedType === type.id ? 'active' : ''
                            }`}
                            onClick={() => setSelectedType(type.id)}
                        >
                            <span>{type.icon}</span>
                            {type.title}
                        </button>
                    ))}

                </div>
            </div>

            {/* SEARCH */}
            <div className="resources-search-section">

                <div className="resources-search-icon">⌕</div>

                <input
                    type="text"
                    placeholder="Search by title, category or topic..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                />

                {q && (
                    <button
                        type="button"
                        className="resources-clear"
                        onClick={() => setQ('')}
                    >
                        Clear
                    </button>
                )}

            </div>

            {/* RESULTS HEADING */}
            <div className="resources-results-heading">

                <h3>
                    {selectedCategory === 'ALL'
                        ? 'Explore Resources'
                        : WELLNESS_CATEGORIES.find(
                        (category) => category.id === selectedCategory
                    )?.title || 'Explore Resources'}
                </h3>

                <span>{filtered.length} available</span>

            </div>

            {/* LOADING */}
            {loading && (
                <div className="resources-message">
                    Loading wellness resources...
                </div>
            )}

            {/* ERROR */}
            {error && (
                <div className="resources-error">
                    {error}
                </div>
            )}

            {/* EMPTY RESULTS */}
            {!loading && !error && filtered.length === 0 && (
                <div className="resources-empty">
                    <div>🔎</div>

                    <h3>No resources found</h3>

                    <p>
                        {q
                            ? 'Try searching with another word or topic.'
                            : 'There are no resources in this section yet. Check back soon.'}
                    </p>
                </div>
            )}

            {/* RESOURCE CARDS */}
            {!loading && !error && filtered.length > 0 && (
                <div className="resources-grid">

                    {filtered.map((resource) => (
                        <div className="resources-card" key={resource.id}>

                            <div className="resources-card-top">

                                <div className="resources-card-icon">
                                    {CATEGORY_ICONS[resource.category] || '✨'}
                                </div>

                                <span className="resources-category">
                                    {resource.category}
                                </span>

                            </div>

                            <span className="resource-type-badge">
                                {resource.resource_type === 'WATCH'
                                    ? '🎧'
                                    : resource.resource_type === 'PRACTICE'
                                        ? '✍️'
                                        : '📚'}

                                {' '}

                                {RESOURCE_TYPE_LABELS[resource.resource_type] || 'Read & Learn'}
                            </span>

                            <h3>{resource.title}</h3>

                            <p className="resources-description">
                                {resource.description}
                            </p>

                            <div className="resources-card-footer">

                                {resource.content && (
                                    <button
                                        type="button"
                                        className="resources-link"
                                        onClick={() => setSelectedResource(resource)}
                                    >
                                        Read inside SemaSpace <span>→</span>
                                    </button>
                                )}

                                {resource.external_link && (
                                    <a
                                        href={resource.external_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="resources-link"
                                    >
                                        External resource <span>↗</span>
                                    </a>
                                )}

                                {!resource.content && !resource.external_link && (
                                    <span className="resources-no-link">
            Content coming soon
        </span>
                                )}

                            </div>

                        </div>
                    ))}

                </div>
            )}

            {/* REMINDER */}
            <div className="resources-reminder">

                <span>💙</span>

                <div>
                    <h4>A gentle reminder</h4>

                    <p>
                        Taking care of your wellbeing is a journey.
                        Start small, learn at your own pace, and remember
                        that seeking support is a strength.
                    </p>
                </div>


            </div>
            {/* IN-PLATFORM RESOURCE READER */}
            {selectedResource && (
                <div
                    className="resource-reader-overlay"
                    onClick={() => setSelectedResource(null)}
                >
                    <div
                        className="resource-reader-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="resource-reader-header">
                            <div>
                    <span className="resources-eyebrow">
                        SEMASPACE WELLNESS LIBRARY
                    </span>

                                <h2>{selectedResource.title}</h2>

                                <span className="resources-category">
                        {selectedResource.category}
                    </span>
                            </div>

                            <button
                                type="button"
                                className="resource-reader-close"
                                onClick={() => setSelectedResource(null)}
                                aria-label="Close resource"
                            >
                                ×
                            </button>
                        </div>

                        <div className="resource-reader-content">
                            {selectedResource.content.split('\n').map((paragraph, index) => (
                                <p key={index}>
                                    {paragraph}
                                </p>
                            ))}
                        </div>

                        {selectedResource.external_link && (
                            <div className="resource-reader-footer">
                                <a
                                    href={selectedResource.external_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Explore additional material ↗
                                </a>
                            </div>
                        )}

                    </div>
                </div>
            )}

        </div>
    );
}