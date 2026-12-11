import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { SERVER_URL } from '../utils/api';
import { formatMemoryDate, getMemoryTitle, updateMemoryFavorite } from '../utils/memory';

const mediaTypeLabels = {
  image: 'Ảnh',
  video: 'Video',
  audio: 'Ghi âm',
  letter: 'Thư tay'
};

const getDate = (memory) => {
  if (!memory.memoryDate) return null;
  const date = new Date(memory.memoryDate);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (date) => date ? formatMemoryDate(date) : 'Chưa có ngày';

const TimelineMedia = ({ memory }) => {
  const source = `${SERVER_URL}${memory.fileUrl}`;
  if (memory.fileType === 'image' || memory.fileType === 'letter') {
    return <img src={source} alt={getMemoryTitle(memory)} />;
  }
  return <div className={`timeline-media-indicator ${memory.fileType}`}>{memory.fileType === 'video' ? '▶' : '♪'}<span>{mediaTypeLabels[memory.fileType]}</span></div>;
};

const groupMemories = (memories) => {
  const groups = new Map();
  memories.forEach((memory) => {
    const date = getDate(memory);
    const year = date ? String(date.getFullYear()) : 'undated';
    const month = date ? date.toLocaleDateString('vi-VN', { month: 'long' }) : 'Chưa có ngày';
    if (!groups.has(year)) groups.set(year, new Map());
    const monthGroups = groups.get(year);
    if (!monthGroups.has(month)) monthGroups.set(month, []);
    monthGroups.get(month).push(memory);
  });
  return groups;
};

const TimelinePage = () => {
  const navigate = useNavigate();
  const [memories, setMemories] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [search, setSearch] = useState('');
  const [albumFilter, setAlbumFilter] = useState('all');
  const [sortDirection, setSortDirection] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState('');

  const fetchTimeline = async () => {
    try {
      setLoading(true);
      setError('');
      const albumsResponse = await api.get('/albums');
      const albumList = Array.isArray(albumsResponse.data) ? albumsResponse.data : [];
      const memoryResponses = await Promise.all(albumList.map((album) => api.get(`/albums/${album._id}/memories`)));
      const allMemories = memoryResponses.flatMap((response, index) => (
        (response.data?.memories || []).map((memory) => ({ ...memory, album: response.data.album || album }))
      ));
      setAlbums(albumList);
      setMemories(allMemories);
    } catch (err) {
      console.error('Load timeline error:', err);
      setError('Không thể tải dòng thời gian.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimeline();
  }, []);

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

  const timelineGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = memories.filter((memory) => {
      const searchable = [memory.title, memory.extractedText, memory.location, memory.album?.title].filter(Boolean).join(' ').toLowerCase();
      return (!query || searchable.includes(query)) && (albumFilter === 'all' || memory.albumId === albumFilter || memory.album?._id === albumFilter);
    });

    filtered.sort((first, second) => {
      const firstDate = getDate(first);
      const secondDate = getDate(second);
      if (!firstDate && !secondDate) return new Date(second.createdAt || 0) - new Date(first.createdAt || 0);
      if (!firstDate) return 1;
      if (!secondDate) return -1;
      const difference = secondDate - firstDate;
      return sortDirection === 'newest' ? difference : -difference;
    });
    return groupMemories(filtered);
  }, [memories, search, albumFilter, sortDirection]);

  const hasResults = Array.from(timelineGroups.values()).some((monthGroups) => Array.from(monthGroups.values()).some((items) => items.length > 0));

  return (
    <div className="timeline-page">
      <div className="page-header-row">
        <div>
          <p className="page-kicker">MemoryVerse Journey</p>
          <h1>Timeline</h1>
          <p className="page-description">Nhìn lại hành trình của bạn theo từng thời điểm.</p>
        </div>
        <button type="button" className="btn-outline" onClick={() => navigate('/memories')}>Quản lý Memories</button>
      </div>

      <div className="timeline-toolbar">
        <div className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm ký ức, địa điểm, album..." /></div>
        <select value={albumFilter} onChange={(event) => setAlbumFilter(event.target.value)}><option value="all">Tất cả album</option>{albums.map((album) => <option key={album._id} value={album._id}>{album.title}</option>)}</select>
        <select value={sortDirection} onChange={(event) => setSortDirection(event.target.value)}><option value="newest">Mới nhất trước</option><option value="oldest">Cũ nhất trước</option></select>
      </div>

      {loading ? <div className="timeline-loading"><div /><div /><div /></div> : error ? (
        <div className="state-box error-state"><p>{error}</p><button type="button" className="btn-primary" onClick={fetchTimeline}>Thử lại</button></div>
      ) : !hasResults ? (
        <div className="state-box empty-state-box"><p>{memories.length === 0 ? 'Chưa có ký ức nào để tạo dòng thời gian.' : 'Không tìm thấy ký ức phù hợp.'}</p><button type="button" className="btn-primary" onClick={() => navigate('/memories')}>Về Memories</button></div>
      ) : (
        <div className="timeline-groups">
          {Array.from(timelineGroups.entries()).map(([year, monthGroups]) => (
            <section key={year} className="timeline-year-group">
              <h2>{year === 'undated' ? 'Chưa có ngày' : year}</h2>
              <div className="timeline-year-line">
                {Array.from(monthGroups.entries()).map(([month, monthMemories]) => (
                  <div key={`${year}-${month}`} className="timeline-month-group">
                    <h3>{month}</h3>
                    <div className="timeline-memory-list">
                      {monthMemories.map((memory) => {
                        const date = getDate(memory);
                        return <article key={memory._id} className="timeline-memory-card" onClick={() => navigate(`/memories/${memory._id}`)}><div className="timeline-memory-media"><TimelineMedia memory={memory} /></div><div className="timeline-memory-content"><div className="timeline-memory-heading"><span className="timeline-memory-date">{formatDate(date)}</span><button type="button" className={`favorite-toggle-timeline ${memory.isFavorite ? 'is-favorite' : ''}`} title={memory.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'} aria-label={memory.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'} disabled={togglingId === memory._id} onClick={(event) => handleToggleFavorite(event, memory)}>{memory.isFavorite ? '♥' : '♡'}</button></div><h4>{getMemoryTitle(memory)}</h4><p className="timeline-album-name">{memory.album?.title || 'Album'}</p>{memory.location && <p className="timeline-location">📍 {memory.location}</p>}{memory.extractedText && <p className="timeline-excerpt">{memory.extractedText}</p>}</div></article>;
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default TimelinePage;
