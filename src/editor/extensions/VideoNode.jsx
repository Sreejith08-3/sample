import React, { memo } from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { withBlockShell } from './shared';

const VideoNodeView = memo(({ node, deleteNode }) => {
    return withBlockShell(
        <div className="rendered-block">
            <iframe
                className="video-frame"
                src={node.attrs.src}
                title="Embedded video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
            />
        </div>,
        'video-node',
        {},
        { onDelete: deleteNode }
    );
});

VideoNodeView.displayName = 'VideoNodeView';

const VideoNode = Node.create({
    name: 'video',
    group: 'block',
    atom: true,
    draggable: true,
    addAttributes() {
        return {
            src: { default: null },
        };
    },
    parseHTML() {
        return [{ tag: 'iframe[src]' }];
    },
    renderHTML({ HTMLAttributes }) {
        return ['iframe', mergeAttributes(HTMLAttributes)];
    },
    addNodeView() {
        return ReactNodeViewRenderer(VideoNodeView);
    },
});

export default VideoNode;
