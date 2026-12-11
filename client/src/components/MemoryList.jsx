import React from 'react';
import { SERVER_URL } from '../utils/api';

export default function MemoryList({ memories, onOpenMemory, timelineSortMode, setTimelineSortMode }) {
  const sortedMemories = [...memories].sort((a, b) => {
    if (timelineSortMode === 'upload') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }

    const dateA = new Date(a.memoryDate || a.createdAt);
    const dateB = new Date(b.memoryDate || b.createdAt);
    return dateB - dateA;
  });

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px', gap: '8px', alignItems: 'center' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Sắp xếp theo:</span>
        <select
          value={timelineSortMode}
          onChange={(e) => setTimelineSortMode(e.target.value)}
          style={{ fontSize: '13px', padding: '6px 12px', border: '1px solid rgba(168, 139, 119, 0.3)', borderRadius: '6px', background: '#fff', color: 'var(--text-primary)', outline: 'none', cursor: 'pointer' }}
        >
          <option value="upload">Thời gian tải lên (Mới nhất)</option>
          <option value="event">Thời gian của kỷ niệm</option>
        </select>
      </div>

      <div style={{ position: 'relative', paddingLeft: '24px' }}>
        <div style={{ position: 'absolute', left: '7px', top: 0, bottom: 0, width: '2px', background: 'var(--light-brown)', opacity: 0.3 }}></div>

        {memories.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            <p style={{ fontSize: '36px', marginBottom: '16px' }}>🎞️</p>
            <p>Hành trình này chưa có kỷ niệm nào.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {sortedMemories.map((memory) => (
              <div key={memory._id} style={{ display: 'flex', gap: '24px', position: 'relative' }}>
                <div style={{ position: 'absolute', left: '-22px', top: '24px', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary-brown)', border: '2px solid var(--bg-dark)' }}></div>

                <div
                  onClick={() => onOpenMemory(memory)}
                  style={{ flex: 1, background: '#FFFFFF', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(168, 139, 119, 0.2)', boxShadow: 'var(--shadow-soft)', cursor: 'pointer', display: 'flex', gap: '16px', alignItems: 'center' }}
                >
                  <div style={{ width: '120px', height: '120px', borderRadius: '8px', overflow: 'hidden', background: '#f5f5f5', flexShrink: 0 }}>
                    {memory.fileType === 'video' ? (
                      <video src={`${SERVER_URL}${memory.fileUrl}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : memory.fileType === 'audio' ? (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--light-brown)', color: 'white', fontSize: '32px' }}>🎵</div>
                    ) : (
                      <img src={`${SERVER_URL}${memory.fileUrl}`} alt="Memory" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.2)' }} />
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--light-brown)', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px' }}>
                      {new Date(memory.memoryDate || memory.createdAt).toLocaleDateString('vi-VN')} {memory.location ? `• ${memory.location}` : ''}
                    </div>
                    <h4 style={{ fontSize: '18px', color: 'var(--text-primary)', marginBottom: '8px' }}>
                      {memory.title || (memory.fileType === 'audio' ? 'Đoạn ghi âm' : memory.fileType === 'letter' ? 'Thư tay' : 'Kỷ niệm')}
                    </h4>
                    {memory.extractedText && (
                      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        "{memory.extractedText}"
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
