import React, { memo } from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import FileUploadWidget from '../../components/widgets/FileUploadWidget';
import { withBlockShell } from './shared';

const FileUploadNodeView = memo(({ node, updateAttributes, deleteNode }) => {
    return withBlockShell(
        <FileUploadWidget
            files={node.attrs.files}
            editable={true}
            onChange={(files) => updateAttributes({ files })}
        />,
        'file-upload-node',
        {},
        { onDelete: deleteNode }
    );
});

FileUploadNodeView.displayName = 'FileUploadNodeView';

const FileUploadNode = Node.create({
    name: 'fileUpload',
    group: 'block',
    draggable: true,
    atom: true,
    addAttributes() {
        return {
            files: {
                default: [],
            },
        };
    },
    parseHTML() {
        return [{ tag: 'div[data-type="file-upload"]' }];
    },
    renderHTML({ HTMLAttributes }) {
        return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'file-upload' })];
    },
    addNodeView() {
        return ReactNodeViewRenderer(FileUploadNodeView);
    },
});

export default FileUploadNode;
