import React, { memo, useEffect, useState } from 'react';
import { Extension } from '@tiptap/core';
import Suggestion from '@tiptap/suggestion';
import { createRoot } from 'react-dom/client';
import { CalendarDays, FileUp, Heading1, Image as ImageIcon, ListTodo, Video } from 'lucide-react';

const COMMAND_ITEMS = [
    { title: 'Heading', description: 'Insert a page heading', type: 'heading', icon: Heading1, searchTerms: ['heading'] },
    { title: 'Todo', description: 'Insert a todo list', type: 'todo', icon: ListTodo, searchTerms: ['todo', 'tasks'] },
    { title: 'Calendar', description: 'Insert a calendar widget', type: 'calendar', icon: CalendarDays, searchTerms: ['calendar', 'date'] },
    { title: 'File Upload', description: 'Insert a file upload widget', type: 'fileUpload', icon: FileUp, searchTerms: ['file', 'upload'] },
    { title: 'Image', description: 'Insert an image block', type: 'image', icon: ImageIcon, searchTerms: ['image', 'photo'] },
    { title: 'Video', description: 'Insert a video embed', type: 'video', icon: Video, searchTerms: ['video', 'embed'] },
];

const SlashList = memo(({ items, command }) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
        setSelectedIndex(0);
    }, [items]);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (!items.length) {
                return;
            }

            if (event.key === 'ArrowDown') {
                event.preventDefault();
                setSelectedIndex((current) => (current + 1) % items.length);
            }

            if (event.key === 'ArrowUp') {
                event.preventDefault();
                setSelectedIndex((current) => (current - 1 + items.length) % items.length);
            }

            if (event.key === 'Enter') {
                event.preventDefault();
                command(items[selectedIndex]);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [command, items, selectedIndex]);

    return (
        <div className="slash-menu">
            {items.map((item, index) => {
                const Icon = item.icon;

                return (
                    <button
                        key={item.type}
                        type="button"
                        className={`slash-menu-item ${selectedIndex === index ? 'active' : ''}`}
                        onMouseEnter={() => setSelectedIndex(index)}
                        onMouseDown={(event) => {
                            event.preventDefault();
                            command(item);
                        }}
                    >
                        <div>
                            <strong>{item.title}</strong>
                            <span>{item.description}</span>
                        </div>
                        <Icon size={16} />
                    </button>
                );
            })}
        </div>
    );
});

SlashList.displayName = 'SlashList';

export const createSlashCommands = ({ onCommand }) => {
    return Extension.create({
        name: 'slashCommands',
        addProseMirrorPlugins() {
            return [
                Suggestion({
                    editor: this.editor,
                    char: '/',
                    startOfLine: false,
                    items: ({ query }) => {
                        return COMMAND_ITEMS.filter((item) => {
                            const haystack = [item.title, item.description, ...item.searchTerms].join(' ').toLowerCase();
                            return haystack.includes(query.toLowerCase());
                        }).slice(0, 6);
                    },
                    command: ({ editor, range, props }) => {
                        onCommand({ editor, type: props.type, range });
                    },
                    render: () => {
                        let popup;
                        let root;

                        const renderMenu = (props) => {
                            root?.render(<SlashList items={props.items} command={(item) => props.command(item)} />);
                        };

                        const updatePosition = (clientRect) => {
                            if (!popup || !clientRect) {
                                return;
                            }

                            const rect = clientRect();

                            if (!rect) {
                                return;
                            }

                            popup.style.left = `${rect.left + window.scrollX}px`;
                            popup.style.top = `${rect.bottom + window.scrollY + 8}px`;
                        };

                        return {
                            onStart: (props) => {
                                popup = document.createElement('div');
                                popup.style.position = 'absolute';
                                popup.style.zIndex = '30';
                                document.body.appendChild(popup);

                                root = createRoot(popup);
                                renderMenu(props);
                                updatePosition(props.clientRect);
                            },
                            onUpdate(props) {
                                renderMenu(props);
                                updatePosition(props.clientRect);
                            },
                            onKeyDown(props) {
                                if (props.event.key === 'Escape') {
                                    root?.unmount();
                                    popup?.remove();
                                    return true;
                                }

                                return false;
                            },
                            onExit() {
                                root?.unmount();
                                popup?.remove();
                            },
                        };
                    },
                }),
            ];
        },
    });
};
