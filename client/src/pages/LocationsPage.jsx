import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { SERVER_URL } from '../utils/api';
import { formatMemoryDate, getMemoryTitle, updateMemoryFavorite } from '../utils/memory';

const mediaPreview = (memory) => {
  if (memory.fileType === 'video') return <div className="media-placeholder">▶</div>;
  if (memory.fileType === 'audio') return <div className="media-placeholder audio-placeholder">🎵</div>;
  if (memory.fileType === 'letter') return <div className="media-placeholder">📝</div>;
  return <img src={`${SERVER_URL}${memory.fileUrl}`} alt={getMemoryTitle(memory)} />;
};

const LocationsPage = () => {
  const navigate = useNavigate();
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [togglingId, setTogglingId] = useState('');

  const fetchLocations = async () => {
    try {
      setLoading(true);
      setError('');
      const albumsResponse = await api.get('/albums');
      const albums = Array.isArray(albumsResponse.data) ? albumsResponse.data : [];
      const responses = await Promise.all(albums.map((album) => api.get(`/albums/${album._id}/memories`)));
      setMemories(responses.flatMap((response, index) => (
        (response.data?.memories || []).map((memory) => ({ ...memory, album: response.data.album || albums[index] }))
      )));
    } catch (err) {
      console.error('Load locations error:', err);
      setError('Không thể tải danh sách địa điểm.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const locationGroups = useMemo(() => {
    const groups = new Map();
    memories.forEach((memory) => {
      const label = memory.location?.trim() || 'Không có địa điểm';
      const key = label === 'Không có địa điểm' ? '__unknown__' : label.toLocaleLowerCase('vi');
      if (!groups.has(key)) groups.set(key, { label, memories: [] });
      groups.get(key).memories.push(memory);
    });
    return Array.from(groups.values()).sort((first, second) => first.label.localeCompare(second.label, 'vi'));
  }, [memories]);

  const visibleGroups = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('vi');
    return locationGroups
      .filter((group) => selectedLocation === 'all' || group.label === selectedLocation)
      .map((group) => ({
        ...group,
        memories: group.memories.filter((memory) => {
          const searchable = [memory.title, memory.extractedText, memory.album?.title, memory.location].filter(Boolean).join(' ').toLocaleLowerCase('vi');
          return !query || searchable.includes(query);
        })
      }))
      .filter((group) => group.memories.length > 0);
  }, [locationGroups, search, selectedLocation]);

  const handleToggleFavorite = async (event, memory) => {
    event.stopPropagation();
    if (togglingId) return;
    try {
      setTogglingId(memory._id);
      const updatedMemory = await updateMemoryFavorite(memory, !memory.isFavorite);
      setMemories((previous) => previous.map((item) => item._id === memory._id ? { ...item, ...updatedMemory } : item));
    } catch (err) {
      console.error('Toggle favorite error:', err);
      alert(err.response?.data?.message || 'Không thể cập nhật yêu thích.');
    } finally {
      setTogglingId('');
    }
  };

  const hasMemories = memories.length > 0;

  return (
    <div className="locations-page">
      <div className="page-header-row">
        <div>
          <p className="page-kicker">MemoryVerse Places</p>
          <h1>Locations</h1>
          <p className="page-description">Khám phá những nơi đã xuất hiện trong hành trình ký ức của bạn.</p>
        </div>
        <button type="button" className="btn-outline" onClick={() => navigate('/memories')}>Quản lý Memories</button>
      </div>

      <div className="locations-toolbar"><div className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm địa điểm hoặc ký ức..." /></div><select value={selectedLocation} onChange={(event) => setSelectedLocation(event.target.value)}><option value="all">Tất cả địa điểm</option>{locationGroups.map((group) => <option key={group.label} value={group.label}>{group.label}</option>)}</select></div>

      {loading ? <div className="state-box">Đang tải địa điểm...</div> : error ? (
        <div className="state-box error-state"><p>{error}</p><button type="button" className="btn-primary" onClick={fetchLocations}>Thử lại</button></div>
      ) : !hasMemories ? (
        <div className="state-box empty-state-box"><p>Chưa có ký ức nào để nhóm theo địa điểm.</p><button type="button" className="btn-primary" onClick={() => navigate('/memories')}>Mở Memories</button></div>
      ) : visibleGroups.length === 0 ? (
        <div className="state-box empty-state-box"><p>Không tìm thấy địa điểm phù hợp.</p><button type="button" className="btn-outline" onClick={() => { setSearch(''); setSelectedLocation('all'); }}>Xóa bộ lọc</button></div>
      ) : (
        <div className="location-groups">{visibleGroups.map((group) => <section key={group.label} className="location-group"><div className="location-group-heading"><div><p className="page-kicker">Memory Place</p><h2>📍 {group.label}</h2></div><span>{group.memories.length} memories</span></div><div className="location-memory-grid">{group.memories.slice(0, 6).map((memory) => <article key={memory._id} className="location-memory-card" onClick={() => navigate(`/memories/${memory._id}`)}><div className="location-memory-media">{mediaPreview(memory)}<button type="button" className={`favorite-toggle-card ${memory.isFavorite ? 'is-favorite' : ''}`} title={memory.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'} aria-label={memory.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'} disabled={togglingId === memory._id} onClick={(event) => handleToggleFavorite(event, memory)}>{memory.isFavorite ? '♥' : '♡'}</button></div><div className="location-memory-body"><span className="memory-date">{formatMemoryDate(memory.memoryDate || memory.createdAt)}</span><h3>{getMemoryTitle(memory)}</h3><p>{memory.album?.title || 'Album'}</p></div></article>)}</div>{group.memories.length > 6 && <p className="location-more-count">+ {group.memories.length - 6} memories khác</p>}</section>)}</div>
      )}
    </div>
  );
};

export default LocationsPage;
