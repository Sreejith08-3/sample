import React from 'react';
import { Bell, CircleHelp, Settings } from 'lucide-react';
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import EditorPage from './pages/EditorPage';
import DashboardPage from './pages/DashboardPage';

const navItems = ['Dashboard', 'Timeline', 'Meetings', 'Deliverables', 'Requirement', 'Uploads'];

const App = () => {
    const location = useLocation();
    const isEditorRoute = location.pathname === '/editor';

    return (
        <div className="app-shell">
            {!isEditorRoute ? (
                <header className="portal-header">
                    <div className="brand-mark" aria-label="Onbrdly">
                        <span className="brand-mark-accent">ON</span>
                        <span className="brand-mark-text">brdly</span>
                    </div>

                    <nav className="portal-nav" aria-label="Primary">
                        <NavLink
                            to="/dashboard"
                            className={({ isActive }) =>
                                `portal-nav-item${isActive ? ' active' : ''}`
                            }
                        >
                            Dashboard
                        </NavLink>
                        {navItems.slice(1).map((item) => (
                            <button key={item} type="button" className="portal-nav-item muted">
                                {item}
                            </button>
                        ))}
                    </nav>

                    <div className="portal-actions">
                        <button type="button" className="icon-button" aria-label="Notifications">
                            <Bell size={18} />
                        </button>
                        <button type="button" className="icon-button" aria-label="Settings">
                            <Settings size={18} />
                        </button>
                        <button type="button" className="icon-button" aria-label="Help">
                            <CircleHelp size={18} />
                        </button>
                        <button type="button" className="avatar-button" aria-label="Profile">
                            SV
                        </button>
                    </div>
                </header>
            ) : null}

            <main className="app-content">
                <Routes>
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/editor" element={<EditorPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                </Routes>
            </main>
        </div>
    );
};

export default App;
