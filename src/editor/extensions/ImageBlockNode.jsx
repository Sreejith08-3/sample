import React, { memo } from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { withBlockShell } from './shared';

const ImageNodeView = memo(({ node, deleteNode }) => {
    return withBlockShell(
        <div className="rendered-block">
            <img className="rendered-image" src={node.attrs.src} alt={node.attrs.alt || 'Embedded'} />
        </div>,
        'image-node',
        {},
        { onDelete: deleteNode }
    );
});

ImageNodeView.displayName = 'ImageNodeView';

const ImageBlockNode = Node.create({
    name: 'image',
    group: 'block',
    atom: true,
    draggable: true,
    addAttributes() {
        return {
            src: { default: null },
            alt: { default: '' },
        };
    },
    parseHTML() {
        return [{ tag: 'img[src]' }];
    },
    renderHTML({ HTMLAttributes }) {
        return ['img', mergeAttributes(HTMLAttributes)];
    },
    addNodeView() {
        return ReactNodeViewRenderer(ImageNodeView);
    },
});

export default ImageBlockNode;
