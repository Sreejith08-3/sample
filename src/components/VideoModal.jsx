import React, { useEffect, useState } from 'react';

const normalizeVideoUrl = (value) => {
    if (value.includes('youtube.com/watch?v=')) {
        return value.replace('watch?v=', 'embed/');
    }

    if (value.includes('youtu.be/')) {
        const id = value.split('/').pop();
        return `https://www.youtube.com/embed/${id}`;
    }

    return value;
};

const VideoModal = ({ show, onClose, onInsert }) => {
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
                        <p className="eyebrow">Video Block</p>
                        <h3>Paste a video URL</h3>
                    </div>
                    <button type="button" className="btn-close" onClick={onClose} />
                </div>
                <input
                    autoFocus
                    type="url"
                    className="form-control"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                />
                <div className="modal-actions-custom">
                    <button type="button" className="btn btn-light" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="button" className="btn btn-dark" onClick={() => onInsert(normalizeVideoUrl(url))}>
                        Insert video
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VideoModal;
