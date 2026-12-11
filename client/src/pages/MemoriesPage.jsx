import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { SERVER_URL } from '../utils/api';
import MemoryModal from '../components/MemoryModal';
import { updateMemoryFavorite } from '../utils/memory';

const formatDate = (value) => {
  if (!value) return 'Chưa có ngày';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Chưa có ngày' : date.toLocaleDateString('vi-VN');
};

const getMemoryTitle = (memory) => memory.title || (memory.fileType === 'audio' ? 'Đoạn ghi âm' : memory.fileType === 'video' ? 'Video ký ức' : memory.fileType === 'letter' ? 'Thư tay' : 'Kỷ niệm');

const MemoriesPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [memories, setMemories] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [search, setSearch] = useState('');
  const [albumFilter, setAlbumFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [togglingId, setTogglingId] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ albumId: '', title: '', memoryDate: '', location: '', fileType: 'image' });

  const fetchMemories = async () => {
    try {
      setLoading(true);
      setError('');
      const albumsResponse = await api.get('/albums');
      const albumList = Array.isArray(albumsResponse.data) ? albumsResponse.data : [];
      const memoryResponses = await Promise.all(albumList.map((album) => api.get(`/albums/${album._id}/memories`)));
      const allMemories = memoryResponses.flatMap((response, index) => (
        (response.data?.memories || []).map((memory) => ({ ...memory, album: response.data.album || album }))
      ));
      allMemories.sort((a, b) => new Date(b.memoryDate || b.createdAt) - new Date(a.memoryDate || a.createdAt));
      setAlbums(albumList);
      setMemories(allMemories);
      setForm((previous) => ({ ...previous, albumId: previous.albumId || albumList[0]?._id || '' }));
    } catch (err) {
      console.error('Load memories error:', err);
      setError('Không thể tải danh sách ký ức.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories();
  }, []);

  const filteredMemories = useMemo(() => {
    const query = search.trim().toLowerCase();
    return memories.filter((memory) => {
      const searchable = [memory.title, memory.extractedText, memory.location, memory.album?.title].filter(Boolean).join(' ').toLowerCase();
      return (!query || searchable.includes(query)) &&
        (albumFilter === 'all' || memory.albumId === albumFilter || memory.album?._id === albumFilter) &&
        (typeFilter === 'all' || memory.fileType === typeFilter);
    });
  }, [memories, search, albumFilter, typeFilter]);

  const openCreate = () => {
    setForm({ albumId: albums[0]?._id || '', title: '', memoryDate: '', location: '', fileType: 'image' });
    setShowCreate(true);
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!form.albumId || !file) {
      alert('Vui lòng chọn album và file cho ký ức.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileType', form.fileType);
    formData.append('title', form.title.trim());
    formData.append('memoryDate', form.memoryDate || new Date().toISOString());
    formData.append('location', form.location.trim());

    try {
      setUploading(true);
      await api.post(`/albums/${form.albumId}/memories`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setShowCreate(false);
      await fetchMemories();
    } catch (err) {
      console.error('Create memory error:', err);
      alert(err.response?.data?.message || 'Không thể tạo ký ức.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (updatedMemory) => {
    await api.put(`/memories/${updatedMemory._id}`, {
      title: updatedMemory.title,
      memoryDate: updatedMemory.memoryDate,
      location: updatedMemory.location
    });
    setSelectedMemory(null);
    await fetchMemories();
  };

  const handleDelete = async (memoryId) => {
    if (!window.confirm('Bạn có chắc muốn xóa vĩnh viễn kỷ niệm này?')) return;
    await api.delete(`/memories/${memoryId}`);
    setSelectedMemory(null);
    await fetchMemories();
  };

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

  return (
    <div className="memories-page">
      <div className="page-header-row">
        <div>
          <p className="page-kicker">MemoryVerse Archive</p>
          <h1>My Memories</h1>
          <p className="page-description">Tất cả những khoảnh khắc bạn đã lưu giữ, trong một nơi dễ tìm lại.</p>
        </div>
        <button type="button" className="btn-primary" onClick={openCreate} disabled={albums.length === 0}>+ Tạo Memory</button>
      </div>

      <div className="memories-toolbar">
        <div className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm theo tiêu đề, nội dung, địa điểm..." /></div>
        <select value={albumFilter} onChange={(event) => setAlbumFilter(event.target.value)}><option value="all">Tất cả album</option>{albums.map((album) => <option key={album._id} value={album._id}>{album.title}</option>)}</select>
        <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option value="all">Tất cả loại</option><option value="image">Ảnh</option><option value="video">Video</option><option value="audio">Ghi âm</option><option value="letter">Thư tay</option></select>
      </div>

      {loading ? <div className="state-box">Đang tải ký ức...</div> : error ? (
        <div className="state-box error-state"><p>{error}</p><button type="button" className="btn-primary" onClick={fetchMemories}>Thử lại</button></div>
      ) : filteredMemories.length === 0 ? (
        <div className="state-box empty-state-box"><p>{memories.length === 0 ? 'Bạn chưa có ký ức nào.' : 'Không tìm thấy ký ức phù hợp.'}</p>{memories.length === 0 && <button type="button" className="btn-primary" onClick={openCreate} disabled={albums.length === 0}>Tạo ký ức đầu tiên</button>}</div>
      ) : (
        <div className="memory-management-grid">
          {filteredMemories.map((memory) => (
            <article key={memory._id} className="memory-management-card" onClick={() => navigate(`/memories/${memory._id}`)}>
              <div className="memory-management-media">
                {memory.fileType === 'video' ? <video src={`${SERVER_URL}${memory.fileUrl}`} /> : memory.fileType === 'audio' ? <div className="media-placeholder audio-placeholder">🎵</div> : memory.fileType === 'letter' ? <div className="media-placeholder">📝</div> : <img src={`${SERVER_URL}${memory.fileUrl}`} alt={getMemoryTitle(memory)} />}
                <button type="button" className={`favorite-toggle-card ${memory.isFavorite ? 'is-favorite' : ''}`} title={memory.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'} aria-label={memory.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'} disabled={togglingId === memory._id} onClick={(event) => handleToggleFavorite(event, memory)}>{memory.isFavorite ? '♥' : '♡'}</button>
              </div>
              <div className="memory-management-body">
                <span className="memory-date">{formatDate(memory.memoryDate || memory.createdAt)}</span>
                <h3>{getMemoryTitle(memory)}</h3>
                {memory.extractedText && <p className="memory-excerpt">{memory.extractedText}</p>}
                <div className="memory-management-meta"><span>{memory.album?.title || 'Album'}</span>{memory.location && <span>📍 {memory.location}</span>}</div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showCreate && <div className="modal-overlay" onClick={() => setShowCreate(false)}><div className="modal-content memory-create-modal" onClick={(event) => event.stopPropagation()}><div className="modal-header-row"><h2>Tạo Memory Mới</h2><button type="button" className="close-icon-btn" onClick={() => setShowCreate(false)}>✕</button></div><form className="album-form" onSubmit={handleCreate}><label><span>Album</span><select value={form.albumId} onChange={(event) => setForm({ ...form, albumId: event.target.value })} required>{albums.map((album) => <option key={album._id} value={album._id}>{album.title}</option>)}</select></label><label><span>File</span><input ref={fileInputRef} type="file" accept="image/*,video/*,audio/*" required /></label><label><span>Loại file</span><select value={form.fileType} onChange={(event) => setForm({ ...form, fileType: event.target.value })}><option value="image">Ảnh</option><option value="video">Video</option><option value="audio">Ghi âm</option><option value="letter">Thư tay</option></select></label><label><span>Tiêu đề</span><input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Ví dụ: Sinh nhật mẹ" /></label><div className="memory-form-row"><label><span>Ngày</span><input type="date" value={form.memoryDate} onChange={(event) => setForm({ ...form, memoryDate: event.target.value })} /></label><label><span>Địa điểm</span><input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="Hà Nội" /></label></div><div className="modal-actions"><button type="button" className="btn-outline" onClick={() => setShowCreate(false)}>Hủy</button><button type="submit" className="btn-primary" disabled={uploading}>{uploading ? 'Đang tải...' : 'Lưu Memory'}</button></div></form></div></div>}

      {selectedMemory && <MemoryModal memory={selectedMemory} onClose={() => setSelectedMemory(null)} onSave={handleSave} onDelete={handleDelete} />}
    </div>
  );
};

export default MemoriesPage;
