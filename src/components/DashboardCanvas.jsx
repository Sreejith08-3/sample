import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    CalendarDays,
    CheckCircle2,
    Circle,
    Clock3,
    FileText,
    Folder,
    GripVertical,
    Plus,
    Trash2,
    Upload,
    Video,
    WandSparkles,
} from 'lucide-react';
import { appendPageBlock, updatePageBlock } from '../lib/editorStorage';

const DEFAULT_PROJECT = {
    title: 'Acme Co - Website Redesign',
    accepted: 'Proposal accepted: July 20, 2025',
};

const DEFAULT_TASKS = [
    { text: 'Complete onboarding questionnaire', done: false },
    { text: 'Upload your brand assets', done: false },
];

const DEFAULT_FILES = [
    { name: 'Brand guidelines (logo, fonts, colors)', size: 0, type: 'application/pdf' },
    { name: 'Company report', size: 0, type: 'application/pdf' },
];

const DEFAULT_MEETING = {
    title: 'Kickoff Strategy Call',
    time: 'Sept 5, 11:00 AM',
};

const DEFAULT_TIMELINE = {
    label: 'Choose a date',
    title: 'Research, setup & strategy alignment',
    body: 'Lorem ipsum dolor sit amet consectetur. Ipsum vel porta eget sit. Facilisis velit malesuada tincidunt urna ut arcu diam.',
};

const getBlocks = (page) => (Array.isArray(page?.content?.content) ? page.content.content : []);

const getTextFromNode = (node) => {
    if (!node) {
        return '';
    }

    if (typeof node.text === 'string') {
        return node.text;
    }

    if (!Array.isArray(node.content)) {
        return '';
    }

    return node.content.map(getTextFromNode).join('').trim();
};

const buildBoardModel = (page) => {
    const blocks = getBlocks(page);
    const headings = blocks.filter((block) => block.type === 'headingBlock').map(getTextFromNode).filter(Boolean);
    const paragraphs = blocks.filter((block) => block.type === 'paragraph').map(getTextFromNode).filter(Boolean);
    const todoBlock = blocks.find((block) => block.type === 'todo');
    const uploadBlock = blocks.find((block) => block.type === 'fileUpload');
    const calendarBlock = blocks.find((block) => block.type === 'calendar');
    const videoBlock = blocks.find((block) => block.type === 'video');

    const acceptedText = paragraphs[0] || DEFAULT_PROJECT.accepted;
    const selectedDate = calendarBlock?.attrs?.selectedDate
        ? new Date(calendarBlock.attrs.selectedDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : DEFAULT_TIMELINE.label;

    return {
        blocks,
        projectTitle: headings[0] || DEFAULT_PROJECT.title,
        projectAccepted: acceptedText,
        timelineTitle: headings[1] || DEFAULT_TIMELINE.title,
        timelineBody: paragraphs[1] || DEFAULT_TIMELINE.body,
        tasks: todoBlock?.attrs?.tasks?.length ? todoBlock.attrs.tasks : DEFAULT_TASKS,
        files: uploadBlock?.attrs?.files?.length ? uploadBlock.attrs.files : DEFAULT_FILES,
        meetingSrc: videoBlock?.attrs?.src || '',
        meetingTitle: headings[2] || DEFAULT_MEETING.title,
        meetingTime: paragraphs[2] || DEFAULT_MEETING.time,
        timelineLabel: selectedDate,
        todoIndex: blocks.findIndex((block) => block.type === 'todo'),
        fileIndex: blocks.findIndex((block) => block.type === 'fileUpload'),
        calendarIndex: blocks.findIndex((block) => block.type === 'calendar'),
        videoIndex: blocks.findIndex((block) => block.type === 'video'),
    };
};

const ProjectMark = () => <div className="editor-project-logo__mark" />;

const DashboardCanvas = memo(
    ({
        page,
        interactive = false,
        mode = 'dashboard',
        builderSlot = null,
        sidebarSlot = null,
        emptyAction = null,
        onRequestMeeting = null,
    }) => {
        const [localPage, setLocalPage] = useState(page);
        const uploadInputRef = useRef(null);

        useEffect(() => {
            setLocalPage(page);
        }, [page]);

        const model = useMemo(() => buildBoardModel(localPage), [localPage]);

        const applyUpdate = useCallback(
            (blockIndex, nextBlock) => {
                if (!interactive || !localPage?.id || blockIndex < 0) {
                    return;
                }

                const updatedPage = updatePageBlock(localPage.id, blockIndex, nextBlock);

                if (updatedPage) {
                    setLocalPage(updatedPage);
                }
            },
            [interactive, localPage?.id]
        );

        const ensureBlock = useCallback(
            (blockType, factory) => {
                if (!interactive || !localPage?.id) {
                    return null;
                }

                const existingIndex = model.blocks.findIndex((block) => block.type === blockType);

                if (existingIndex >= 0) {
                    return {
                        index: existingIndex,
                        block: model.blocks[existingIndex],
                    };
                }

                const appendedPage = appendPageBlock(localPage.id, factory());

                if (!appendedPage) {
                    return null;
                }

                setLocalPage(appendedPage);
                const appendedBlocks = getBlocks(appendedPage);
                const appendedIndex = appendedBlocks.findIndex((block) => block.type === blockType);

                return appendedIndex >= 0
                    ? { index: appendedIndex, block: appendedBlocks[appendedIndex] }
                    : null;
            },
            [interactive, localPage?.id, model.blocks]
        );

        const toggleTask = useCallback(
            (taskIndex) => {
                const todoReference =
                    model.todoIndex >= 0
                        ? { index: model.todoIndex, block: model.blocks[model.todoIndex] }
                        : ensureBlock('todo', () => ({
                              type: 'todo',
                              attrs: { tasks: DEFAULT_TASKS },
                          }));

                if (!todoReference) {
                    return;
                }

                const sourceTasks = todoReference.block?.attrs?.tasks?.length ? todoReference.block.attrs.tasks : DEFAULT_TASKS;
                const tasks = sourceTasks.map((task, index) =>
                    index === taskIndex ? { ...task, done: !task.done } : task
                );

                applyUpdate(todoReference.index, {
                    ...todoReference.block,
                    attrs: { ...(todoReference.block?.attrs ?? {}), tasks },
                });
            },
            [applyUpdate, ensureBlock, model]
        );

        const handleFileUpload = useCallback(
            (event) => {
                const uploadReference =
                    model.fileIndex >= 0
                        ? { index: model.fileIndex, block: model.blocks[model.fileIndex] }
                        : ensureBlock('fileUpload', () => ({
                              type: 'fileUpload',
                              attrs: { files: [] },
                          }));

                if (!uploadReference) {
                    return;
                }

                const nextFiles = Array.from(event.target.files ?? []).map((file) => ({
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    lastModified: file.lastModified,
                }));

                if (!nextFiles.length) {
                    return;
                }

                const existingFiles = uploadReference.block?.attrs?.files ?? [];
                applyUpdate(uploadReference.index, {
                    ...uploadReference.block,
                    attrs: {
                        ...(uploadReference.block?.attrs ?? {}),
                        files: [...existingFiles, ...nextFiles],
                    },
                });

                event.target.value = '';
            },
            [applyUpdate, ensureBlock, model]
        );

        const handleAddTask = useCallback(() => {
            const todoReference =
                model.todoIndex >= 0
                    ? { index: model.todoIndex, block: model.blocks[model.todoIndex] }
                    : ensureBlock('todo', () => ({
                          type: 'todo',
                          attrs: { tasks: DEFAULT_TASKS },
                      }));

            if (!todoReference) return;

            const tasks = [...(todoReference.block?.attrs?.tasks ?? DEFAULT_TASKS), { text: 'New task', done: false, desc: '' }];
            applyUpdate(todoReference.index, {
                ...todoReference.block,
                attrs: { ...(todoReference.block?.attrs ?? {}), tasks },
            });
        }, [applyUpdate, ensureBlock, model]);

        const handleAddFile = useCallback(() => {
            uploadInputRef.current?.click();
        }, []);

        const handleRemoveFile = useCallback(
            (fileIndex) => {
                if (model.fileIndex < 0) {
                    return;
                }

                const files = model.files.filter((_, index) => index !== fileIndex);
                applyUpdate(model.fileIndex, {
                    ...model.blocks[model.fileIndex],
                    attrs: { ...(model.blocks[model.fileIndex]?.attrs ?? {}), files },
                });
            },
            [applyUpdate, model]
        );

        const handleAddStage = useCallback(() => {
            // Since timeline is derived from headings/paragraphs mainly, 
            // In a real app we might insert a new heading/paragraph block.
            // For now let's just log or show how it would work if it were its own block.
            console.log('Add stage requested');
        }, []);

        const statusCount = model.tasks.filter((task) => task.done).length;
        const taskTotal = model.tasks.length || 1;
        const cardModeClass = mode === 'editor' ? 'portal-board editor-mode' : 'portal-board dashboard-mode';

        // Dynamic Timeline Stages (simulated with some logic)
        const timelineStages = useMemo(() => {
            // In real app, this might be a 'timeline' block type. 
            // Here we have one main stage and hardcoded ones to match Figma.
            return [
                { label: model.timelineLabel, title: model.timelineTitle, body: model.timelineBody, active: true },
                { label: 'Month 2', title: 'Campaign launch + creative testing', body: '', active: false },
                { label: 'Month 3', title: 'Optimization & scale-up', body: '', active: false },
                { label: 'Month 4+', title: 'Reporting, scaling & growth roadmap', body: '', active: false },
            ];
        }, [model.timelineBody, model.timelineLabel, model.timelineTitle]);

        if (!getBlocks(localPage).length && mode === 'dashboard') {
            return (
                <section className={`${cardModeClass} portal-board-empty-state`}>
                    <article className="dashboard-generated-empty">
                        <span className="dashboard-generated-empty__icon">
                            <WandSparkles size={22} />
                        </span>
                        <h3>No dashboard has been built yet</h3>
                        <p>Open the editor, drag widgets into the builder, and save to publish the client dashboard.</p>
                        {emptyAction}
                    </article>
                </section>
            );
        }

        return (
            <section className={cardModeClass}>
                <div className="portal-board-grid">
                    <section className="editor-surface-card editor-project-card glass-card">
                        <div className="editor-project-card__identity">
                            <div className="editor-project-logo" aria-hidden="true">
                                <ProjectMark />
                            </div>
                            <div>
                                <h2>{model.projectTitle}</h2>
                                <p>{model.projectAccepted}</p>
                            </div>
                        </div>
                        {mode === 'dashboard' ? <span className="status-pill">In Progress</span> : null}
                    </section>

                    <section className="editor-surface-card editor-meeting-card glass-card">
                        <div className="card-heading">
                            <div className="title-with-icon primary">
                                <Video size={16} />
                                <h3>Meetings</h3>
                            </div>
                        </div>

                        {mode === 'editor' ? (
                            <button type="button" className="editor-inline-add" onClick={onRequestMeeting}>
                                <Plus size={16} />
                                <span>Schedule a meeting</span>
                            </button>
                        ) : (
                            <>
                                <div className="meeting-callout" style={{ background: 'var(--panel-soft)', border: 'none', borderRadius: '16px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px', transition: 'all 0.3s ease' }}>
                                    <div className="meeting-callout__icon" style={{ width: '40px', height: '40px', background: '#fff', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
                                        <img src="https://upload.wikimedia.org/wikipedia/commons/9/9b/Google_Meet_icon_%282020%29.svg" alt="Meet" style={{ width: '24px', height: '24px' }} />
                                    </div>
                                    <div>
                                        <strong style={{ fontSize: '15px', color: '#2a2930', fontWeight: '600' }}>{model.meetingTitle}</strong>
                                        <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#8d8b98', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Clock3 size={14} />
                                            {model.meetingTime}
                                        </p>
                                    </div>
                                </div>
                                <div className="meeting-buttons" style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <button type="button" className="meeting-button secondary" style={{ height: '44px', borderRadius: '12px', background: '#fff', border: '1px solid #e4e3ee', color: '#2a2930', fontWeight: '500', fontSize: '14px' }}>
                                        Reschedule
                                    </button>
                                    <a
                                        className="meeting-button primary"
                                        style={{ height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg, #6374ff 0%, #4b5bff 100%)', color: '#fff', fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(99, 116, 255, 0.2)' }}
                                        href={model.meetingSrc || '#'}
                                        target={model.meetingSrc ? '_blank' : undefined}
                                        rel={model.meetingSrc ? 'noreferrer' : undefined}
                                        onClick={(event) => {
                                            if (!model.meetingSrc) {
                                                event.preventDefault();
                                            }
                                        }}
                                    >
                                        Join Call
                                    </a>
                                </div>
                            </>
                        )}
                    </section>

                    <section className="editor-surface-card editor-next-steps-card glass-card">
                        <div className="card-heading">
                            <div className="title-with-icon success">
                                <CheckCircle2 size={16} />
                                <h3>Next Steps</h3>
                            </div>
                        </div>

                        <div className={`todo-progress-container ${mode === 'editor' ? 'editor' : ''}`}>
                            <div className="todo-progress-header">
                                <p style={{ fontSize: '13px', color: '#3f3d46', margin: 0 }}>
                                    Clear, actionable steps you can complete to keep the project moving forward.
                                </p>
                                <span style={{ fontSize: '13px', fontWeight: '500', color: '#8d8b98', whiteSpace: 'nowrap' }}>
                                    {statusCount} of {taskTotal}
                                </span>
                            </div>
                            <div className="todo-progress-segments">
                                {Array.from({ length: Math.max(taskTotal, 8) }).map((_, index) => (
                                    <div 
                                        key={index} 
                                        className={`todo-progress-segment ${index < statusCount ? 'active' : ''}`} 
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="task-list">
                            {model.tasks.map((task, index) => (
                                <button
                                    key={`${task.text}-${index}`}
                                    type="button"
                                    className="task-item board-task-item"
                                    onClick={() => toggleTask(index)}
                                    disabled={!interactive}
                                    style={{ textAlign: 'left', alignItems: 'flex-start' }}
                                >
                                    <span className="task-icon">
                                        {task.done ? (
                                            <CheckCircle2 size={18} style={{ color: 'var(--blue)' }} />
                                        ) : (
                                            <div style={{ width: 18, height: 18, border: '2px solid #dcdbe2', borderRadius: '50%' }} />
                                        )}
                                    </span>
                                    <div className="todo-item-content">
                                        <span className={task.done ? 'todo-item-text done' : 'todo-item-text'} style={{ textDecoration: task.done ? 'line-through' : 'none', color: task.done ? '#7b7885' : '#3f3d46' }}>
                                            {task.text}
                                        </span>
                                        {task.desc && (
                                            <span className="todo-item-desc" style={{ display: 'block' }}>{task.desc}</span>
                                        )}
                                    </div>
                                    {mode === 'editor' ? <GripVertical size={14} className="board-row-grip" style={{ marginTop: '4px' }} /> : null}
                                </button>
                            ))}

                            {mode === 'editor' ? (
                                <button type="button" className="editor-list-add" onClick={handleAddTask} style={{ border: 'none', width: '100%', background: 'none' }}>
                                    <Plus size={16} />
                                    <span>Add Task</span>
                                </button>
                            ) : null}
                        </div>
                    </section>

                    <section className="editor-surface-card editor-uploads-card glass-card">
                        <div className="card-heading">
                            <div className="title-with-icon warning">
                                <Upload size={16} />
                                <h3>Upload Assets</h3>
                            </div>
                        </div>

                        <div className="asset-list">
                            {model.files.map((file, index) => (
                                <div key={`${file.name}-${index}`} className="asset-item">
                                    <div className="asset-item__left">
                                        {mode === 'editor' ? <GripVertical size={14} className="board-row-grip" /> : null}
                                        <span className={`asset-icon ${file.type?.includes('pdf') || file.name.endsWith('.pdf') ? 'pdf' : ''}`}>
                                            <FileText size={14} />
                                        </span>
                                        <div>
                                            <strong>{file.name}</strong>
                                            <p style={{ fontSize: '12px', color: '#9895a4', margin: '2px 0 0' }}>
                                                {file.size ? `${Math.ceil(file.size / 1024)} KB` : 'file.pdf'}
                                            </p>
                                        </div>
                                    </div>
                                    {mode === 'editor' ? null : (
                                        <button
                                            type="button"
                                            className="asset-action"
                                            aria-label="Remove asset"
                                            onClick={() => handleRemoveFile(index)}
                                            disabled={!interactive}
                                        >
                                            {file.type?.includes('pdf') || file.name.endsWith('.pdf') ? <Trash2 size={14} /> : <Upload size={14} />}
                                        </button>
                                    )}
                                </div>
                            ))}
                            {mode === 'editor' ? (
                                <button type="button" className="editor-list-add compact" onClick={handleAddFile} style={{ border: 'none', width: '100%', background: 'none' }}>
                                    <Plus size={16} />
                                    <span>Add Required Inputs</span>
                                </button>
                            ) : null}
                        </div>

                        <label className="enhanced-dropzone" style={{ marginTop: '16px' }}>
                            <input
                                ref={uploadInputRef}
                                className="file-input"
                                type="file"
                                multiple
                                hidden
                                onChange={handleFileUpload}
                                disabled={!interactive}
                            />
                            <div className="dropzone-icon-box">
                                <Folder size={24} />
                            </div>
                            <div className="dropzone-text">
                                <strong>Click to upload,</strong>
                                <span>or drag and drop other files you want to share. Up to 50 MB in size.</span>
                            </div>
                        </label>
                    </section>

                    <section className="editor-surface-card editor-timeline-card glass-card">
                        <div className="card-heading">
                            <div className="title-with-icon accent">
                                <CalendarDays size={16} />
                                <h3>Project Timeline</h3>
                            </div>
                        </div>

                        {mode === 'editor' ? (
                            <>
                                <div className="editor-timeline-shell" style={{ border: 'none', background: '#fff', borderRadius: '18px', padding: '20px' }}>
                                    <div className="editor-timeline-event" style={{ borderLeft: '2px solid #e3e1eb', paddingLeft: '24px', position: 'relative' }}>
                                        <div style={{ position: 'absolute', left: '-10px', top: '0', width: '18px', height: '18px', borderRadius: '50%', background: '#fff', border: '1px solid #7d88ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#6171ff' }} />
                                        </div>
                                        <span className="editor-timeline-chip" style={{ fontSize: '12px', color: '#8d8b98', background: '#f7f7fc', padding: '4px 8px', borderRadius: '6px' }}>{model.timelineLabel}</span>
                                        <h4 style={{ margin: '8px 0', fontSize: '15px', fontWeight: '600' }}>{model.timelineTitle}</h4>
                                        <p style={{ margin: 0, fontSize: '13px', color: '#8d8b98' }}>{model.timelineBody}</p>
                                    </div>
                                </div>
                                <button type="button" className="editor-list-add timeline" onClick={handleAddStage} style={{ border: 'none', width: '100%', background: 'none' }}>
                                    <Plus size={16} />
                                    <span>Add Project Stage</span>
                                </button>
                            </>
                        ) : (
                            <div className="timeline-shell" style={{ border: 'none', background: '#fff', borderRadius: '18px', padding: '24px' }}>
                                {timelineStages.map((stage, idx) => (
                                    <div key={idx} className={`timeline-row ${stage.active ? 'active' : ''}`} style={{ display: 'flex', gap: '20px', paddingBottom: idx === timelineStages.length - 1 ? 0 : '24px', position: 'relative' }}>
                                        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <div style={{ 
                                                width: '18px', 
                                                height: '18px', 
                                                borderRadius: '50%', 
                                                background: '#fff', 
                                                border: stage.active ? '1px solid #7d88ff' : '1px solid #d8d5e2', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center',
                                                flexShrink: 0
                                            }}>
                                                {stage.active && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#6171ff' }} />}
                                            </div>
                                            {idx !== timelineStages.length - 1 && (
                                                <div style={{ width: '2px', flex: 1, background: '#e3e1eb', marginTop: '4px', marginBottom: '-24px' }} />
                                            )}
                                        </div>
                                        <div className="timeline-copy" style={{ opacity: stage.active ? 1 : 0.5 }}>
                                            <p style={{ margin: 0, fontSize: '12px', color: '#8d8b98' }}>{stage.label}</p>
                                            <strong style={{ display: 'block', margin: '4px 0', fontSize: '15px' }}>{stage.title}</strong>
                                            {stage.body && <span style={{ fontSize: '13px', color: '#8d8b98', lineHeight: '1.5' }}>{stage.body}</span>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {mode === 'editor' ? (
                        <section className="editor-builder-wrap">
                            {builderSlot}
                            <div className="editor-builder-rail" aria-label="Builder controls">
                                <button type="button" className="editor-builder-rail__button">
                                    <span aria-hidden="true">↑</span>
                                </button>
                                <button type="button" className="editor-builder-rail__button">
                                    <span aria-hidden="true">↓</span>
                                </button>
                                <button type="button" className="editor-builder-rail__button danger">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </section>
                    ) : null}

                    {mode === 'editor' ? sidebarSlot : null}
                </div>
            </section>
        );
    }
);

DashboardCanvas.displayName = 'DashboardCanvas';

export default DashboardCanvas;
