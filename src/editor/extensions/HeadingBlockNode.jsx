import React, { memo } from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import { NodeViewContent, ReactNodeViewRenderer } from '@tiptap/react';
import { withBlockShell } from './shared';

const HeadingBlockComponent = memo(({ node, deleteNode }) => {
    return withBlockShell(
        <div className="heading-block" data-level={node.attrs.level}>
            <NodeViewContent className="block-content-editable" />
        </div>,
        'heading-node',
        { 'data-level': node.attrs.level },
        { onDelete: deleteNode }
    );
});

HeadingBlockComponent.displayName = 'HeadingBlockComponent';

const HeadingBlockNode = Node.create({
    name: 'headingBlock',
    group: 'block',
    content: 'inline*',
    draggable: true,
    addAttributes() {
        return {
            level: {
                default: 1,
            },
        };
    },
    parseHTML() {
        return [
            { tag: 'div[data-type="heading-block"][data-level="1"]' },
            { tag: 'div[data-type="heading-block"][data-level="2"]' },
            { tag: 'div[data-type="heading-block"][data-level="3"]' },
        ];
    },
    renderHTML({ HTMLAttributes }) {
        return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'heading-block', 'data-level': HTMLAttributes.level || 1 }), 0];
    },
    addNodeView() {
        return ReactNodeViewRenderer(HeadingBlockComponent);
    },
});

export default HeadingBlockNode;
