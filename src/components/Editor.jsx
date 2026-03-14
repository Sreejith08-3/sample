import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { ArrowLeft, Download, Save, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import ImageModal from './ImageModal';
import VideoModal from './VideoModal';
import DashboardCanvas from './DashboardCanvas';
import ParagraphNode from '../editor/extensions/ParagraphNode.jsx';
import HeadingBlockNode from '../editor/extensions/HeadingBlockNode.jsx';
import TodoNode from '../editor/extensions/TodoNode.jsx';
import CalendarNode from '../editor/extensions/CalendarNode.jsx';
import FileUploadNode from '../editor/extensions/FileUploadNode.jsx';
import VideoNode from '../editor/extensions/VideoNode.jsx';
import ImageBlockNode from '../editor/extensions/ImageBlockNode.jsx';
import {
    createDefaultDoc,
    createPageSnapshot,
    exportPageJson,
    loadLatestPage,
    savePageSnapshot,
} from '../lib/editorStorage';

const steps = [
    { label: 'Setup', status: 'complete' },
    { label: 'Input', status: 'complete' },
    { label: 'Structure', status: 'complete' },
    { label: 'Design', status: 'current' },
    { label: 'Onboarding', status: 'current' },
    { label: 'Review & Send', status: 'upcoming' },
];

const getInitialContent = () => loadLatestPage()?.content ?? createDefaultDoc();

const Editor = memo(() => {
    const navigate = useNavigate();
    const [currentPage, setCurrentPage] = useState(() => loadLatestPage());
    const [previewContent, setPreviewContent] = useState(() => getInitialContent());
    const [imageModalOpen, setImageModalOpen] = useState(false);
    const [videoModalOpen, setVideoModalOpen] = useState(false);
    const [pendingInsert, setPendingInsert] = useState(null);
    const [saveMessage, setSaveMessage] = useState('');
    const [isDraggingOver, setIsDraggingOver] = useState(false);
    const pendingRangeRef = useRef(null);

    const openImagePrompt = useCallback((payload = {}) => {
        pendingRangeRef.current = payload.range ?? null;
        setPendingInsert(payload.insertAt ? { insertAt: payload.insertAt } : null);
        setImageModalOpen(true);
    }, []);

    const openVideoPrompt = useCallback((payload = {}) => {
        pendingRangeRef.current = payload.range ?? null;
        setPendingInsert(payload.insertAt ? { insertAt: payload.insertAt } : null);
        setVideoModalOpen(true);
    }, []);

    const insertBlock = useCallback(
        (editorInstance, type, options = {}) => {
            if (!editorInstance) {
                return;
            }

            const chain = editorInstance.chain().focus();

            if (options.range) {
                chain.deleteRange(options.range);
            }

            if (typeof options.insertAt === 'number' && options.content) {
                chain.insertContentAt(options.insertAt, options.content);
                chain.run();
                return;
            }

            switch (type) {
                case 'paragraph':
                    chain.insertContent({ type: 'paragraph' }).run();
                    break;
                case 'heading':
                    chain.insertContent({ type: 'headingBlock', attrs: { level: 1 } }).run();
                    break;
                case 'todo':
                    chain.insertContent({
                        type: 'todo',
                        attrs: { tasks: [{ text: 'New task', done: false }] },
                    }).run();
                    break;
                case 'calendar':
                    chain.insertContent({
                        type: 'calendar',
                        attrs: { selectedDate: null },
                    }).run();
                    break;
                case 'fileUpload':
                    chain.insertContent({
                        type: 'fileUpload',
                        attrs: { files: [] },
                    }).run();
                    break;
                case 'meeting':
                case 'video':
                    openVideoPrompt(options);
                    break;
                case 'image':
                    openImagePrompt(options);
                    break;
                default:
                    break;
            }
        },
        [openImagePrompt, openVideoPrompt]
    );

    const createBlockContent = useCallback((type) => {
        switch (type) {
            case 'heading':
                return { type: 'headingBlock', attrs: { level: 1 } };
            case 'paragraph':
                return { type: 'paragraph' };
            case 'todo':
                return { type: 'todo', attrs: { tasks: [{ text: 'Dragged task', done: false }] } };
            case 'calendar':
                return { type: 'calendar', attrs: { selectedDate: null } };
            case 'fileUpload':
                return { type: 'fileUpload', attrs: { files: [] } };
            default:
                return null;
        }
    }, []);

    const handleComponentDrop = useCallback(
        (editorInstance, clientX, clientY, nodeType) => {
            if (!editorInstance || !nodeType) {
                return;
            }

            const coordinates = editorInstance.view.posAtCoords({ left: clientX, top: clientY });
            const insertAt = coordinates?.pos ?? editorInstance.state.doc.content.size;

            insertBlock(editorInstance, nodeType, {
                insertAt,
                content: createBlockContent(nodeType),
            });

            if (nodeType === 'image' || nodeType === 'video' || nodeType === 'meeting') {
                setPendingInsert({ insertAt });
            }
        },
        [createBlockContent, insertBlock]
    );

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                paragraph: false,
                heading: false,
                bulletList: false,
                orderedList: false,
                listItem: false,
            }),
            Placeholder.configure({
                placeholder: 'Add a widget or structure',
            }),
            ParagraphNode,
            HeadingBlockNode,
            TodoNode,
            CalendarNode,
            FileUploadNode,
            ImageBlockNode,
            VideoNode,
        ],
        editorProps: {
            attributes: {
                class: 'block-editor-surface',
            },
            handleDOMEvents: {
                dragover: (_view, event) => {
                    if (event.dataTransfer?.types?.includes('application/tiptap-block')) {
                        event.preventDefault();
                        setIsDraggingOver(true);
                        return true;
                    }

                    return false;
                },
                dragenter: () => {
                    setIsDraggingOver(true);
                    return false;
                },
                dragleave: () => {
                    setIsDraggingOver(false);
                    return false;
                },
            },
            handleDrop: (_view, event, _slice, moved) => {
                setIsDraggingOver(false);

                if (moved) {
                    return false;
                }

                const nodeType = event.dataTransfer?.getData('application/tiptap-block');

                if (!nodeType) {
                    return false;
                }

                handleComponentDrop(editor, event.clientX, event.clientY, nodeType);
                return true;
            },
        },
        content: getInitialContent(),
        onUpdate: ({ editor: nextEditor }) => {
            setPreviewContent(nextEditor.getJSON());
        },
    });

    const clearPendingState = useCallback(() => {
        pendingRangeRef.current = null;
        setPendingInsert(null);
    }, []);

    const handleImageInsert = useCallback(
        (url) => {
            if (url && editor) {
                const target = pendingInsert?.insertAt;
                const content = {
                    type: 'image',
                    attrs: { src: url, alt: 'Inserted image' },
                };

                if (pendingRangeRef.current) {
                    editor.chain().focus().deleteRange(pendingRangeRef.current).run();
                }

                if (typeof target === 'number') {
                    editor.chain().focus().insertContentAt(target, content).run();
                } else {
                    editor.chain().focus().insertContent(content).run();
                }
            }

            setImageModalOpen(false);
            clearPendingState();
        },
        [clearPendingState, editor, pendingInsert]
    );

    const handleVideoInsert = useCallback(
        (url) => {
            if (url && editor) {
                const target = pendingInsert?.insertAt;
                const content = {
                    type: 'video',
                    attrs: { src: url },
                };

                if (pendingRangeRef.current) {
                    editor.chain().focus().deleteRange(pendingRangeRef.current).run();
                }

                if (typeof target === 'number') {
                    editor.chain().focus().insertContentAt(target, content).run();
                } else {
                    editor.chain().focus().insertContent(content).run();
                }
            }

            setVideoModalOpen(false);
            clearPendingState();
        },
        [clearPendingState, editor, pendingInsert]
    );

    const persistSnapshot = useCallback(() => {
        if (!editor) {
            return null;
        }

        const snapshot = createPageSnapshot(editor.getJSON(), currentPage?.id ?? null);
        savePageSnapshot(snapshot);
        setCurrentPage(snapshot);
        return snapshot;
    }, [currentPage?.id, editor]);

    const handleSave = useCallback(() => {
        const snapshot = persistSnapshot();

        if (snapshot) {
            setSaveMessage(`Saved ${new Date(snapshot.savedAt).toLocaleString()}`);
        }
    }, [persistSnapshot]);

    const handleContinue = useCallback(() => {
        const snapshot = persistSnapshot();

        if (snapshot) {
            setSaveMessage(`Published ${new Date(snapshot.savedAt).toLocaleString()}`);
            navigate('/dashboard');
        }
    }, [navigate, persistSnapshot]);

    const handleExportJson = useCallback(() => {
        const snapshot = persistSnapshot();

        if (!snapshot) {
            return;
        }

        const rawJson = exportPageJson(snapshot);
        const blob = new Blob([rawJson], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${snapshot.id}.json`;
        link.click();
        URL.revokeObjectURL(url);
        setSaveMessage('JSON exported');
    }, [persistSnapshot]);

    useEffect(() => {
        if (!saveMessage) {
            return undefined;
        }

        const timeoutId = window.setTimeout(() => setSaveMessage(''), 2400);
        return () => window.clearTimeout(timeoutId);
    }, [saveMessage]);

    const previewPage = {
        id: currentPage?.id ?? 'draft-page',
        savedAt: currentPage?.savedAt ?? new Date().toISOString(),
        content: previewContent,
    };

    return (
        <div className="editor-page">
            <header className="editor-topbar figma-editor-topbar">
                <div className="editor-brand" aria-label="Onbrdly">
                    <span className="brand-mark-accent">ON</span>
                    <span className="brand-mark-text">brdly</span>
                </div>

                <div className="editor-stepper">
                    <button type="button" className="editor-stepper__back" aria-label="Go back" onClick={() => navigate('/dashboard')}>
                        <ArrowLeft size={16} />
                    </button>

                    <nav className="editor-step-nav" aria-label="Progress">
                        {steps.map((step, index) => (
                            <div key={step.label} className={`editor-step ${step.status}`}>
                                <div className="editor-step-label">{step.label}</div>
                                <div className="editor-step-indicator">
                                    {index < steps.length - 1 && (
                                        <div className="editor-step-connector">
                                            <div className="connector-dot"></div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </nav>
                </div>

                <div className="editor-topbar__actions">
                    {saveMessage ? <span className="editor-save-message">{saveMessage}</span> : null}
                    <button type="button" className="icon-button" aria-label="Save draft" onClick={handleSave}>
                        <Save size={18} />
                    </button>
                    <button type="button" className="editor-text-action secondary" onClick={() => navigate('/dashboard')}>
                        Cancel
                    </button>
                    <button type="button" className="editor-text-action primary" onClick={handleContinue}>
                        Continue
                    </button>
                </div>
            </header>

            <DashboardCanvas
                page={previewPage}
                mode="editor"
                onRequestMeeting={() => openVideoPrompt()}
                sidebarSlot={<Sidebar onInsertBlock={(type) => insertBlock(editor, type)} />}
                builderSlot={
                    <div
                        className={`editor-builder-card${isDraggingOver ? ' drag-active' : ''} glass-card`}
                        style={{ background: 'rgba(255, 255, 255, 0.4)', backdropFilter: 'blur(20px)' }}
                        onDragOver={(event) => {
                            if (event.dataTransfer?.types?.includes('application/tiptap-block')) {
                                event.preventDefault();
                                setIsDraggingOver(true);
                            }
                        }}
                        onDragLeave={() => setIsDraggingOver(false)}
                        onDrop={(event) => {
                            const nodeType = event.dataTransfer?.getData('application/tiptap-block');

                            if (!nodeType) {
                                return;
                            }

                            event.preventDefault();
                            setIsDraggingOver(false);
                            handleComponentDrop(editor, event.clientX, event.clientY, nodeType);
                        }}
                    >
                        {!editor?.isEmpty ? null : (
                            <div className="editor-builder-empty">
                                <p>Add a widget or structure</p>
                                <div className="editor-builder-empty__actions">
                                    <button type="button" className="editor-builder-empty__button">
                                        <Sparkles size={16} />
                                    </button>
                                    <button type="button" className="editor-builder-empty__button">
                                        <Sparkles size={16} />
                                    </button>
                                </div>
                            </div>
                        )}

                        <EditorContent editor={editor} />
                    </div>
                }
            />

            <div className="editor-floating-actions">
                <button 
                    type="button" 
                    className="floating-action-primary"
                    onClick={handleSave}
                >
                    <Sparkles size={24} />
                    <span>Save Draft</span>
                </button>
                <button 
                    type="button" 
                    className="floating-action-secondary"
                    onClick={handleExportJson}
                    aria-label="Export JSON"
                >
                    <Download size={20} />
                </button>
            </div>

            <ImageModal
                show={imageModalOpen}
                onClose={() => {
                    setImageModalOpen(false);
                    clearPendingState();
                }}
                onInsert={handleImageInsert}
            />
            <VideoModal
                show={videoModalOpen}
                onClose={() => {
                    setVideoModalOpen(false);
                    clearPendingState();
                }}
                onInsert={handleVideoInsert}
            />
        </div>
    );
});

Editor.displayName = 'Editor';

export default Editor;
