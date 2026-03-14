import React, { useEffect, useState } from 'react';
import { ArrowRight, PenSquare, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardCanvas from '../components/DashboardCanvas';
import {
    createPageSnapshot,
    createStarterDoc,
    loadLatestPage,
    savePageSnapshot,
} from '../lib/editorStorage';

const DashboardPage = () => {
    const navigate = useNavigate();
    const [page, setPage] = useState(() => loadLatestPage());

    useEffect(() => {
        const refreshPage = () => {
            setPage(loadLatestPage());
        };

        window.addEventListener('focus', refreshPage);
        window.addEventListener('storage', refreshPage);

        return () => {
            window.removeEventListener('focus', refreshPage);
            window.removeEventListener('storage', refreshPage);
        };
    }, []);

    const handleStartTemplate = () => {
        const snapshot = createPageSnapshot(createStarterDoc());
        savePageSnapshot(snapshot);
        setPage(snapshot);
        navigate('/editor');
    };

    return (
        <section className="dashboard-page generated-dashboard-page">
            <div className="dashboard-copy dashboard-copy--linked">
                <div>
                    <h1 style={{ fontSize: '40px', fontWeight: '700', letterSpacing: '-0.02em', marginBottom: '8px' }}>
                        Welcome to Your Project Portal
                    </h1>
                    <p style={{ fontSize: '16px', color: '#8d8b98', fontWeight: '400' }}>
                        Track progress, manage assets, and stay connected with your growth team.
                    </p>
                </div>

                <div className="dashboard-copy-actions">
                    {!page ? (
                        <button type="button" className="dashboard-editor-link" onClick={handleStartTemplate}>
                            <Plus size={17} />
                            <span>Start with Template</span>
                        </button>
                    ) : null}
                    <Link to="/editor" className="dashboard-editor-link" style={{ fontSize: '14px', fontWeight: '600', color: '#5568ff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <PenSquare size={17} />
                        <span>{page ? 'Edit Dashboard' : 'Open Editor'}</span>
                    </Link>
                </div>
            </div>

            <div className="dashboard-content-container">
                <DashboardCanvas
                    page={page}
                    interactive
                    emptyAction={
                        page ? (
                            <Link to="/editor" className="dashboard-empty-link">
                                <span>Open the editor</span>
                                <ArrowRight size={16} />
                            </Link>
                        ) : (
                            <button type="button" className="dashboard-empty-link" onClick={handleStartTemplate}>
                                <span>Start with template</span>
                                <ArrowRight size={16} />
                            </button>
                        )
                    }
                />
            </div>
        </section>
    );
};

export default DashboardPage;
