import React, { useRef, useState } from 'react';

export default function MemoryUpload({ onUpload, uploading }) {
  const [uploadType, setUploadType] = useState('image');
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    onUpload(file, uploadType);
    event.target.value = '';
  };

  const acceptTypes = uploadType === 'video'
    ? 'video/*'
    : uploadType === 'audio'
      ? 'audio/*'
      : 'image/*';

  return (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
      <select
        value={uploadType}
        onChange={(e) => setUploadType(e.target.value)}
        className="form-input"
        style={{ width: '130px', padding: '8px', marginBottom: 0 }}
      >
        <option value="image">🖼️ Ảnh</option>
        <option value="video">🎥 Video</option>
        <option value="audio">🎵 Ghi âm</option>
        <option value="letter">📝 Thư tay</option>
      </select>

      <div style={{ position: 'relative' }}>
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptTypes}
          onChange={handleFileChange}
          style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
          disabled={uploading}
        />
        <button className="btn-primary" style={{ pointerEvents: 'none' }}>
          {uploading ? '⏳ Đang tải...' : '➕ Thêm Kỷ Niệm'}
        </button>
      </div>
    </div>
  );
}
