import React, { memo } from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import TodoWidget from '../../components/widgets/TodoWidget';
import { withBlockShell } from './shared';

const TodoNodeView = memo(({ node, updateAttributes, deleteNode }) => {
    return withBlockShell(
        <TodoWidget
            tasks={node.attrs.tasks}
            editable={true}
            onChange={(tasks) => updateAttributes({ tasks })}
        />,
        'todo-node',
        {},
        { onDelete: deleteNode }
    );
});

TodoNodeView.displayName = 'TodoNodeView';

const TodoNode = Node.create({
    name: 'todo',
    group: 'block',
    draggable: true,
    atom: true,
    addAttributes() {
        return {
            tasks: {
                default: [],
            },
        };
    },
    parseHTML() {
        return [{ tag: 'div[data-type="todo"]' }];
    },
    renderHTML({ HTMLAttributes }) {
        return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'todo' })];
    },
    addNodeView() {
        return ReactNodeViewRenderer(TodoNodeView);
    },
});

export default TodoNode;
