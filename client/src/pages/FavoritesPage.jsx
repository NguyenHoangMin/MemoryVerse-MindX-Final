import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { SERVER_URL } from '../utils/api';
import { formatMemoryDate, getMemoryTitle, updateMemoryFavorite } from '../utils/memory';

const FavoritesPage = () => {
  const navigate = useNavigate();
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState('');

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError('');
      const albumsResponse = await api.get('/albums');
      const albums = Array.isArray(albumsResponse.data) ? albumsResponse.data : [];
      const responses = await Promise.all(albums.map((album) => api.get(`/albums/${album._id}/memories`)));
      const favorites = responses.flatMap((response, index) => (
        (response.data?.memories || [])
          .filter((memory) => memory.isFavorite === true)
          .map((memory) => ({ ...memory, album: response.data.album || albums[index] }))
      ));
      favorites.sort((first, second) => new Date(second.memoryDate || second.createdAt || 0) - new Date(first.memoryDate || first.createdAt || 0));
      setMemories(favorites);
    } catch (err) {
      console.error('Load favorites error:', err);
      setError('Không thể tải danh sách yêu thích.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const favoriteCountLabel = useMemo(() => `${memories.length} ký ức`, [memories.length]);

  const handleToggleFavorite = async (event, memory) => {
    event.stopPropagation();
    if (togglingId) return;
    try {
      setTogglingId(memory._id);
      await updateMemoryFavorite(memory, false);
      setMemories((previous) => previous.filter((item) => item._id !== memory._id));
    } catch (err) {
      console.error('Toggle favorite error:', err);
      alert(err.response?.data?.message || 'Không thể cập nhật yêu thích.');
    } finally {
      setTogglingId('');
    }
  };

  return (
    <div className="favorites-page">
      <div className="page-header-row">
        <div>
          <p className="page-kicker">MemoryVerse Saved</p>
          <h1>Favorites</h1>
          <p className="page-description">Những ký ức bạn muốn giữ lại gần nhất.</p>
        </div>
        <span className="favorites-count">{favoriteCountLabel}</span>
      </div>

      {loading ? <div className="state-box">Đang tải Favorites...</div> : error ? (
        <div className="state-box error-state"><p>{error}</p><button type="button" className="btn-primary" onClick={fetchFavorites}>Thử lại</button></div>
      ) : memories.length === 0 ? (
        <div className="state-box empty-state-box"><p>Bạn chưa lưu ký ức yêu thích nào.</p><button type="button" className="btn-primary" onClick={() => navigate('/memories')}>Khám phá Memories</button></div>
      ) : (
        <div className="memory-management-grid">
          {memories.map((memory) => (
            <article key={memory._id} className="memory-management-card favorite-memory-card" onClick={() => navigate(`/memories/${memory._id}`)}>
              <div className="memory-management-media">
                {memory.fileType === 'video' ? <video src={`${SERVER_URL}${memory.fileUrl}`} /> : memory.fileType === 'audio' ? <div className="media-placeholder audio-placeholder">🎵</div> : memory.fileType === 'letter' ? <div className="media-placeholder">📝</div> : <img src={`${SERVER_URL}${memory.fileUrl}`} alt={getMemoryTitle(memory)} />}
                <button type="button" className="favorite-toggle-card is-favorite" title="Bỏ yêu thích" aria-label="Bỏ yêu thích" disabled={togglingId === memory._id} onClick={(event) => handleToggleFavorite(event, memory)}>♥</button>
              </div>
              <div className="memory-management-body">
                <span className="memory-date">{formatMemoryDate(memory.memoryDate || memory.createdAt)}</span>
                <h3>{getMemoryTitle(memory)}</h3>
                <div className="memory-management-meta"><span>{memory.album?.title || 'Album'}</span>{memory.location && <span>📍 {memory.location}</span>}</div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
