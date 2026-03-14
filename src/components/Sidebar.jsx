import React, { memo, useState } from 'react';
import {
    CalendarDays,
    ChevronRight,
    FileUp,
    Heading1,
    ListTodo,
    Type,
    Video,
    Wrench,
} from 'lucide-react';

const blocks = [
    { type: 'paragraph', label: 'Text', icon: Type },
    { type: 'heading', label: 'Header', icon: Heading1 },
    { type: 'todo', label: 'To-Do List', icon: ListTodo },
    { type: 'fileUpload', label: 'Upload', icon: FileUp },
    { type: 'calendar', label: 'Timeline', icon: CalendarDays },
    { type: 'meeting', label: 'Meeting', icon: Video },
    { type: 'video', label: 'Video', icon: Video },
];

const Sidebar = memo(({ onInsertBlock = null }) => {
    const [activeTab, setActiveTab] = useState('widgets');
    const visibleBlocks = activeTab === 'widgets'
        ? blocks.filter(({ type }) => ['todo', 'fileUpload', 'calendar', 'meeting', 'video'].includes(type))
        : blocks.filter(({ type }) => ['paragraph', 'heading'].includes(type));

    return (
        <aside className="editor-side-stack" style={{ background: 'transparent', border: 'none', boxShadow: 'none' }}>
            <button type="button" className="editor-template-card" style={{ background: '#fff', borderRadius: '16px', padding: '16px 20px', width: '100%', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid #e4e3ee', cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: '#f7f7fc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Wrench size={14} style={{ color: '#8d8b98' }} />
                    </div>
                    <span style={{ fontSize: '15px', fontWeight: '600', color: '#2a2930' }}>Select Template</span>
                </div>
                <ChevronRight size={18} style={{ color: '#bbb8c6' }} />
            </button>

            <section className="editor-tools-panel" style={{ background: '#fff', borderRadius: '24px', border: '1px solid #e4e3ee', padding: '24px', boxShadow: 'var(--shadow)' }}>
                <div className="editor-tools-header" style={{ marginBottom: '20px' }}>
                    <div className="title-with-icon primary" style={{ color: '#5568ff' }}>
                        <Wrench size={18} />
                        <h2 style={{ fontSize: '16px', fontWeight: '700' }}>Tools</h2>
                    </div>
                </div>

                <div className="editor-tool-tabs-container">
                    <div className="editor-tool-tabs">
                        <button 
                            type="button" 
                            className={`editor-tool-tab ${activeTab === 'widgets' ? 'active' : ''}`} 
                            onClick={() => setActiveTab('widgets')}
                        >
                            Widgets
                        </button>
                        <button 
                            type="button" 
                            className={`editor-tool-tab ${activeTab === 'structure' ? 'active' : ''}`} 
                            onClick={() => setActiveTab('structure')}
                        >
                            Structure
                        </button>
                    </div>
                </div>

                <div className="editor-tool-grid">
                    {visibleBlocks.map(({ type, label, icon: Icon }) => (
                        <button
                            key={label}
                            type="button"
                            draggable
                            className="editor-tool-card"
                            onClick={() => onInsertBlock?.(type)}
                            onDragStart={(event) => {
                                event.dataTransfer.setData('application/tiptap-block', type);
                                event.dataTransfer.effectAllowed = 'move';
                            }}
                        >
                            <div className="editor-tool-card__icon">
                                <Icon size={18} />
                            </div>
                            <span className="editor-tool-card__label">{label}</span>
                        </button>
                    ))}
                </div>

            </section>
        </aside>
    );
});

Sidebar.displayName = 'Sidebar';

export default Sidebar;
