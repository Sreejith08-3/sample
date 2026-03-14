import React, { memo } from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import { NodeViewContent, ReactNodeViewRenderer } from '@tiptap/react';
import { withBlockShell } from './shared';

const ParagraphBlockComponent = memo(({ deleteNode }) => {
    return withBlockShell(<NodeViewContent className="block-content-editable paragraph-block" />, 'paragraph-node', {}, { onDelete: deleteNode });
});

ParagraphBlockComponent.displayName = 'ParagraphBlockComponent';

const ParagraphNode = Node.create({
    name: 'paragraph',
    group: 'block',
    content: 'inline*',
    draggable: true,
    parseHTML() {
        return [{ tag: 'div[data-type="paragraph"]' }];
    },
    renderHTML({ HTMLAttributes }) {
        return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'paragraph' }), 0];
    },
    addNodeView() {
        return ReactNodeViewRenderer(ParagraphBlockComponent);
    },
});

export default ParagraphNode;
