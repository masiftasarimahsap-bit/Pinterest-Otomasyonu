'use client';

import { useState, useRef } from 'react';

export default function UploadZone({ onUpload, uploading }) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length > 0 && onUpload) {
      onUpload(files);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0 && onUpload) {
      onUpload(files);
    }
    // Reset input
    e.target.value = '';
  };

  return (
    <div
      className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      {uploading ? (
        <>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <div className="upload-text">Yükleniyor...</div>
        </>
      ) : (
        <>
          <div className="upload-icon">📸</div>
          <div className="upload-text">
            Fotoğrafları sürükleyip bırakın veya tıklayın
          </div>
          <div className="upload-hint">
            JPEG, PNG, WebP, GIF • Maksimum 20MB
          </div>
        </>
      )}
    </div>
  );
}
