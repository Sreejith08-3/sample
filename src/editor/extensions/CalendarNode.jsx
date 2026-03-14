import React, { memo, useCallback } from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import CalendarWidget from '../../components/widgets/CalendarWidget';
import { withBlockShell } from './shared';

const CalendarNodeView = memo(({ node, updateAttributes, deleteNode }) => {
    const handleChange = useCallback(
        (selectedDate) => {
            updateAttributes({ selectedDate });
        },
        [updateAttributes]
    );

    return withBlockShell(
        <CalendarWidget selectedDate={node.attrs.selectedDate} editable={true} onChange={handleChange} />,
        'calendar-node',
        {},
        { onDelete: deleteNode }
    );
});

CalendarNodeView.displayName = 'CalendarNodeView';

const CalendarNode = Node.create({
    name: 'calendar',
    group: 'block',
    draggable: true,
    atom: true,
    addAttributes() {
        return {
            selectedDate: {
                default: null,
            },
        };
    },
    parseHTML() {
        return [{ tag: 'div[data-type="calendar"]' }];
    },
    renderHTML({ HTMLAttributes }) {
        return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'calendar' })];
    },
    addNodeView() {
        return ReactNodeViewRenderer(CalendarNodeView);
    },
});

export default CalendarNode;
