import React, { memo, useCallback } from 'react';
import { FileText, Folder, Trash2, Upload } from 'lucide-react';

const FileUploadWidget = memo(({ files = [], editable = false, onChange }) => {
    const handleFiles = useCallback(
        (event) => {
            const nextFiles = Array.from(event.target.files ?? []).map((file) => ({
                name: file.name,
                size: file.size,
                type: file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : ''),
                lastModified: file.lastModified,
            }));

            if (nextFiles.length) {
                onChange?.([...(files ?? []), ...nextFiles]);
            }
        },
        [files, onChange]
    );

    const deleteFile = useCallback((index) => {
        onChange?.(files.filter((_, i) => i !== index));
    }, [files, onChange]);

    return (
        <div className="block-widget">
            <div className="card-heading">
                <div className="title-with-icon warning">
                    <Upload size={16} />
                    <h3 className="widget-title">Upload Assets</h3>
                </div>
            </div>

            <div className="asset-list" style={{ marginBottom: '16px' }}>
                {files.map((file, index) => (
                    <div key={`${file.name}-${index}`} className="asset-item">
                        <div className="asset-item__left">
                            <span className={`asset-icon ${file.type?.includes('pdf') || file.name.endsWith('.pdf') ? 'pdf' : ''}`}>
                                <FileText size={14} />
                            </span>
                            <div>
                                <strong>{file.name}</strong>
                                <p>{file.size ? `${Math.ceil(file.size / 1024)} KB` : 'file.pdf'}</p>
                            </div>
                        </div>
                        <button type="button" className="asset-action" onClick={() => deleteFile(index)} disabled={!editable}>
                            {editable ? <Trash2 size={14} /> : (file.type?.includes('pdf') ? <Trash2 size={14} /> : <Upload size={14} />)}
                        </button>
                    </div>
                ))}
            </div>

            {editable ? (
                <label className="enhanced-dropzone">
                    <input className="file-input" type="file" multiple hidden onChange={handleFiles} />
                    <div className="dropzone-icon-box">
                        <Folder size={24} />
                    </div>
                    <div className="dropzone-text">
                        <strong>Click to upload,</strong>
                        <span>or drag and drop other files you want to share. Up to 50 MB in size.</span>
                    </div>
                </label>
            ) : null}
        </div>
    );
});

FileUploadWidget.displayName = 'FileUploadWidget';

export default FileUploadWidget;
