import React, { useEffect, useState } from 'react';
import { SERVER_URL } from '../utils/api';

export default function MemoryModal({ memory, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState('');
  const [memoryDate, setMemoryDate] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    if (!memory) return;
    setTitle(memory.title || '');
    setMemoryDate(memory.memoryDate ? new Date(memory.memoryDate).toISOString().split('T')[0] : '');
    setLocation(memory.location || '');
  }, [memory]);

  if (!memory) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({
      ...memory,
      title,
      memoryDate: memoryDate || new Date().toISOString(),
      location
    });
  };

  return (
    <div className="modal-overlay" style={{ padding: '40px', boxSizing: 'border-box' }}>
      <div style={{ width: '100%', maxWidth: '1000px', height: '100%', display: 'flex', gap: '24px', position: 'relative' }}>
        <div style={{ flex: 1, background: '#000', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
          {memory.fileType === 'video' ? (
            <video src={`${SERVER_URL}${memory.fileUrl}`} style={{ maxHeight: '100%', maxWidth: '100%' }} controls autoPlay />
          ) : memory.fileType === 'audio' ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
              <div style={{ width: '200px', height: '200px', borderRadius: '50%', background: 'linear-gradient(45deg, #3b82f6, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '80px' }}>🎵</span>
              </div>
              <audio src={`${SERVER_URL}${memory.fileUrl}`} controls autoPlay />
            </div>
          ) : (
            <img src={`${SERVER_URL}${memory.fileUrl}`} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} alt="memory" />
          )}
        </div>

        <div className="modal-content" style={{ width: '350px', height: 'max-content' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Kỷ niệm</h3>
            <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '20px', cursor: 'pointer' }}>✖</button>
          </div>

          <form onSubmit={handleSubmit}>
            <label style={{ fontSize: '14px', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Nội dung / Câu chuyện</label>
            <textarea
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input"
              style={{ minHeight: '120px', resize: 'vertical' }}
              placeholder="Thêm câu chuyện hoặc mô tả..."
            />

            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Thời gian</label>
                <input
                  type="date"
                  className="form-input"
                  value={memoryDate}
                  onChange={(e) => setMemoryDate(e.target.value)}
                  style={{ padding: '10px' }}
                />
              </div>

              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Địa điểm</label>
                <input
                  type="text"
                  className="form-input"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="VD: Hà Nội"
                  style={{ padding: '10px' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                Lưu lại
              </button>
              <button type="button" onClick={() => onDelete(memory._id)} className="btn-primary" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                🗑️ Xóa
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
