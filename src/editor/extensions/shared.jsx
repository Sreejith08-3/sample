import React from 'react';
import { GripVertical, Trash2 } from 'lucide-react';
import { NodeViewWrapper } from '@tiptap/react';

export const BlockHandle = () => {
    return (
        <button type="button" className="drag-handle" data-drag-handle contentEditable={false} tabIndex={-1}>
            <GripVertical size={16} />
        </button>
    );
};

export const withBlockShell = (children, className = '', extraProps = {}, options = {}) => {
    return (
        <NodeViewWrapper className={`block-node ${className}`.trim()} {...extraProps}>
            <BlockHandle />
            <div className="block-body">{children}</div>
            {options.onDelete ? (
                <button type="button" className="block-delete-button" onClick={options.onDelete} contentEditable={false} tabIndex={-1}>
                    <Trash2 size={14} />
                </button>
            ) : null}
        </NodeViewWrapper>
    );
};
