import React, { useEffect, useState } from 'react';

const ImageModal = ({ show, onClose, onInsert }) => {
    const [url, setUrl] = useState('');

    useEffect(() => {
        if (!show) {
            setUrl('');
        }
    }, [show]);

    if (!show) {
        return null;
    }

    return (
        <div className="modal-backdrop-custom" onClick={onClose}>
            <div className="modal-card-custom" onClick={(event) => event.stopPropagation()}>
                <div className="modal-header-custom">
                    <div>
                        <p className="eyebrow">Image Block</p>
                        <h3>Paste an image URL</h3>
                    </div>
                    <button type="button" className="btn-close" onClick={onClose} />
                </div>
                <input
                    autoFocus
                    type="url"
                    className="form-control"
                    placeholder="https://example.com/image.jpg"
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                />
                <div className="modal-actions-custom">
                    <button type="button" className="btn btn-light" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="button" className="btn btn-dark" onClick={() => onInsert(url)}>
                        Insert image
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImageModal;
