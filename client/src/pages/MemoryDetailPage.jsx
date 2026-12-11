import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { SERVER_URL } from '../utils/api';
import MemoryModal from '../components/MemoryModal';
import { updateMemoryFavorite } from '../utils/memory';

const mediaTypeLabels = {
  image: 'Ảnh',
  video: 'Video',
  audio: 'Ghi âm',
  letter: 'Thư tay'
};

const formatDate = (value) => {
  if (!value) return 'Chưa có ngày';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Chưa có ngày' : date.toLocaleDateString('vi-VN');
};

const MemoryMedia = ({ memory }) => {
  const source = `${SERVER_URL}${memory.fileUrl}`;

  if (memory.fileType === 'video') {
    return <video src={source} controls playsInline aria-label={memory.title || 'Video ký ức'} />;
  }

  if (memory.fileType === 'audio') {
    return <div className="memory-audio-detail"><div className="audio-detail-icon">♪</div><audio src={source} controls aria-label={memory.title || 'Ghi âm ký ức'} /></div>;
  }

  return <img src={source} alt={memory.title || (memory.fileType === 'letter' ? 'Thư tay' : 'Ảnh ký ức')} />;
};

const MemoryDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [memory, setMemory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [actionError, setActionError] = useState('');
  const [togglingFavorite, setTogglingFavorite] = useState(false);

  const loadMemory = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const albumsResponse = await api.get('/albums');
      const albums = Array.isArray(albumsResponse.data) ? albumsResponse.data : [];
      const responses = await Promise.all(albums.map((album) => api.get(`/albums/${album._id}/memories`)));
      const match = responses.reduce((result, response, index) => {
        if (result) return result;
        const found = (response.data?.memories || []).find((item) => item._id === id);
        return found ? { ...found, album: response.data.album || albums[index] } : null;
      }, null);

      if (!match) {
        setMemory(null);
        setError('Không tìm thấy ký ức này hoặc ký ức không còn khả dụng.');
        return;
      }
      setMemory(match);
    } catch (err) {
      console.error('Load memory detail error:', err);
      setError('Không thể tải chi tiết ký ức lúc này.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadMemory();
  }, [loadMemory]);

  const handleSave = async (updatedMemory) => {
    try {
      setActionError('');
      const response = await api.put(`/memories/${updatedMemory._id}`, {
        title: updatedMemory.title,
        memoryDate: updatedMemory.memoryDate,
        location: updatedMemory.location
      });
      setMemory((previous) => ({ ...previous, ...response.data }));
      setEditing(false);
    } catch (err) {
      console.error('Update memory error:', err);
      setActionError(err.response?.data?.message || 'Không thể cập nhật ký ức.');
    }
  };

  const handleDelete = async (memoryId) => {
    if (!window.confirm('Bạn có chắc muốn xóa vĩnh viễn kỷ niệm này?')) return;
    try {
      setActionError('');
      await api.delete(`/memories/${memoryId}`);
      navigate('/memories');
    } catch (err) {
      console.error('Delete memory error:', err);
      setActionError(err.response?.data?.message || 'Không thể xóa ký ức.');
    }
  };

  const handleToggleFavorite = async () => {
    try {
      setActionError('');
      setTogglingFavorite(true);
      const updatedMemory = await updateMemoryFavorite(memory, !memory.isFavorite);
      setMemory((previous) => ({ ...previous, ...updatedMemory }));
    } catch (err) {
      console.error('Toggle favorite error:', err);
      setActionError(err.response?.data?.message || 'Không thể cập nhật yêu thích.');
    } finally {
      setTogglingFavorite(false);
    }
  };

  if (loading) {
    return <div className="memory-detail-loading"><div className="memory-detail-skeleton-media" /><div className="memory-detail-skeleton-copy" /></div>;
  }

  if (error || !memory) {
    return <div className="state-box error-state"><p>{error || 'Không tìm thấy ký ức này.'}</p><div className="memory-detail-error-actions"><button type="button" className="btn-outline" onClick={() => navigate('/memories')}>← Về Memories</button><button type="button" className="btn-primary" onClick={loadMemory}>Thử lại</button></div></div>;
  }

  const albumId = memory.album?._id || memory.albumId;
  const albumTitle = memory.album?.title || 'Album không xác định';

  return (
    <div className="memory-detail-page">
      <div className="memory-detail-topbar">
        <button type="button" className="btn-outline" onClick={() => navigate('/memories')}>← Về Memories</button>
        <div className="memory-detail-actions">
          {albumId && <button type="button" className="btn-outline" onClick={() => navigate(`/albums/${albumId}`)}>Xem Album</button>}
          <button type="button" className={`favorite-toggle-detail ${memory.isFavorite ? 'is-favorite' : ''}`} title={memory.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'} aria-label={memory.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'} disabled={togglingFavorite} onClick={handleToggleFavorite}>{memory.isFavorite ? '♥' : '♡'}</button>
          <button type="button" className="btn-primary" onClick={() => setEditing(true)}>Chỉnh sửa</button>
        </div>
      </div>

      {actionError && <div className="memory-detail-action-error">{actionError}</div>}

      <div className="memory-detail-shell">
        <div className={`memory-detail-media memory-detail-media-${memory.fileType}`}>
          <MemoryMedia memory={memory} />
          {memory.fileType === 'letter' && <span className="memory-media-caption">Thư tay</span>}
        </div>

        <div className="memory-detail-info">
          <p className="page-kicker">Memory Detail</p>
          <h1>{memory.title || 'Kỷ niệm chưa đặt tên'}</h1>
          <p className="memory-detail-album">Album: <button type="button" onClick={() => albumId && navigate(`/albums/${albumId}`)}>{albumTitle}</button></p>

          <div className="memory-detail-metadata">
            <div><span>Ngày kỷ niệm</span><strong>{formatDate(memory.memoryDate)}</strong></div>
            <div><span>Địa điểm</span><strong>{memory.location || 'Chưa có địa điểm'}</strong></div>
            <div><span>Loại media</span><strong>{mediaTypeLabels[memory.fileType] || memory.fileType}</strong></div>
            <div><span>Album</span><strong>{albumTitle}</strong></div>
          </div>

          <button type="button" className="memory-delete-action" onClick={() => handleDelete(memory._id)}>Xóa ký ức</button>
        </div>
      </div>

      {memory.extractedText && <section className="memory-text-section"><p className="page-kicker">Memory Text</p><h2>Extracted Text</h2><p>{memory.extractedText}</p></section>}

      {editing && <MemoryModal memory={memory} onClose={() => setEditing(false)} onSave={handleSave} onDelete={handleDelete} />}
    </div>
  );
};

export default MemoryDetailPage;
