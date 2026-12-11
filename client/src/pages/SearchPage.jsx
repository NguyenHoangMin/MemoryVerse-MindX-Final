import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api, { SERVER_URL } from '../utils/api';
import { formatMemoryDate, getMemoryTitle, updateMemoryFavorite } from '../utils/memory';

const normalizeText = (value) => String(value || '').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

const SearchMedia = ({ memory }) => {
  if (memory.fileType === 'video') return <div className="media-placeholder">▶</div>;
  if (memory.fileType === 'audio') return <div className="media-placeholder audio-placeholder">🎵</div>;
  if (memory.fileType === 'letter') return <div className="media-placeholder">📝</div>;
  return <img src={`${SERVER_URL}${memory.fileUrl}`} alt={getMemoryTitle(memory)} />;
};

const SearchPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeFilter, setActiveFilter] = useState('all');
  const [albums, setAlbums] = useState([]);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState('');

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const fetchSearchData = async () => {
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
      console.error('Load search data error:', err);
      setError('Không thể tải dữ liệu tìm kiếm.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSearchData();
  }, []);

  const handleQueryChange = (event) => {
    const value = event.target.value;
    setQuery(value);
    if (value.trim()) setSearchParams({ q: value }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  const albumResults = useMemo(() => {
    const value = normalizeText(query.trim());
    if (!value) return [];
    return albums.filter((album) => normalizeText([album.title, album.description].join(' ')).includes(value));
  }, [albums, query]);

  const memoryResults = useMemo(() => {
    const value = normalizeText(query.trim());
    if (!value) return [];
    return memories.filter((memory) => normalizeText([memory.title, memory.extractedText, memory.location, memory.album?.title].join(' ')).includes(value));
  }, [memories, query]);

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

  const hasQuery = query.trim().length > 0;
  const showAlbums = activeFilter === 'all' || activeFilter === 'albums';
  const showMemories = activeFilter === 'all' || activeFilter === 'memories';
  const hasVisibleResults = (showAlbums && albumResults.length > 0) || (showMemories && memoryResults.length > 0);

  return (
    <div className="search-page">
      <div className="page-header-row">
        <div>
          <p className="page-kicker">MemoryVerse Discovery</p>
          <h1>Search</h1>
          <p className="page-description">Tìm lại ký ức và album của riêng bạn.</p>
        </div>
      </div>

      <div className="search-page-input-wrap">
        <span className="search-page-icon">⌕</span>
        <input autoFocus value={query} onChange={handleQueryChange} placeholder="Tìm tiêu đề, nội dung, địa điểm hoặc album..." aria-label="Tìm kiếm ký ức và album" />
        {hasQuery && <button type="button" className="search-clear-button" onClick={() => { setQuery(''); setSearchParams({}, { replace: true }); }} aria-label="Xóa tìm kiếm" title="Xóa tìm kiếm">✕</button>}
      </div>

      {hasQuery && <div className="search-filter-row"><button type="button" className={activeFilter === 'all' ? 'active' : ''} onClick={() => setActiveFilter('all')}>Tất cả</button><button type="button" className={activeFilter === 'memories' ? 'active' : ''} onClick={() => setActiveFilter('memories')}>Memories ({memoryResults.length})</button><button type="button" className={activeFilter === 'albums' ? 'active' : ''} onClick={() => setActiveFilter('albums')}>Albums ({albumResults.length})</button></div>}
      {loading ? <div className="state-box">Đang tải dữ liệu tìm kiếm...</div> : error ? (
        <div className="state-box error-state"><p>{error}</p><button type="button" className="btn-primary" onClick={fetchSearchData}>Thử lại</button></div>
      ) : !hasQuery ? (
        <div className="search-initial-state"><div className="search-initial-icon">⌕</div><h2>Search your memories and albums</h2><p>Nhập từ khóa để tìm theo tiêu đề, nội dung, địa điểm hoặc tên album.</p></div>
      ) : !hasVisibleResults ? (
        <div className="state-box empty-state-box"><p>Không tìm thấy kết quả cho “{query}”.</p><span>Hãy thử một từ khóa khác.</span></div>
      ) : (
        <div className="search-results">
          {showAlbums && albumResults.length > 0 && <section className="search-result-section"><div className="search-section-heading"><h2>Albums</h2><span>{albumResults.length} kết quả</span></div><div className="search-album-results">{albumResults.map((album) => <article key={album._id} className="search-album-result" onClick={() => navigate(`/albums/${album._id}`)}><div className="search-album-cover">{album.coverImage ? <img src={`${SERVER_URL}${album.coverImage}`} alt={album.title} /> : <span>📁</span>}</div><div><h3>{album.title}</h3><p>{album.description || 'Không có mô tả'}</p><span>{new Date(album.createdAt).toLocaleDateString('vi-VN')}</span></div></article>)}</div></section>}

          {showMemories && memoryResults.length > 0 && <section className="search-result-section"><div className="search-section-heading"><h2>Memories</h2><span>{memoryResults.length} kết quả</span></div><div className="memory-management-grid">{memoryResults.map((memory) => <article key={memory._id} className="memory-management-card" onClick={() => navigate(`/memories/${memory._id}`)}><div className="memory-management-media"><SearchMedia memory={memory} /><button type="button" className={`favorite-toggle-card ${memory.isFavorite ? 'is-favorite' : ''}`} title={memory.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'} aria-label={memory.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'} disabled={togglingId === memory._id} onClick={(event) => handleToggleFavorite(event, memory)}>{memory.isFavorite ? '♥' : '♡'}</button></div><div className="memory-management-body"><span className="memory-date">{formatMemoryDate(memory.memoryDate || memory.createdAt)}</span><h3>{getMemoryTitle(memory)}</h3><div className="memory-management-meta"><span>{memory.album?.title || 'Album'}</span>{memory.location && <span>📍 {memory.location}</span>}</div></div></article>)}</div></section>}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
