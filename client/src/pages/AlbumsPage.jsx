import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { SERVER_URL } from '../utils/api';

const formatDate = (value) => {
  if (!value) return 'Chưa có ngày';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Chưa có ngày';
  return date.toLocaleDateString('vi-VN');
};

const AlbumModal = ({ mode, form, setForm, onClose, onSubmit, submitting }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content album-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-row">
          <h2>{mode === 'edit' ? 'Chỉnh sửa Album' : 'Tạo Album Mới'}</h2>
          <button type="button" className="close-icon-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={onSubmit} className="album-form">
          <label>
            <span>Tên album</span>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ví dụ: Hè 2026"
              required
            />
          </label>

          <label>
            <span>Mô tả</span>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Ghi chú về album này..."
              rows="4"
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-outline" onClick={onClose}>Hủy</button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Đang lưu...' : mode === 'edit' ? 'Lưu thay đổi' : 'Tạo album'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AlbumsPage = () => {
  const navigate = useNavigate();
  const [albums, setAlbums] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState(null);

  const [form, setForm] = useState({ title: '', description: '' });

  const fetchAlbums = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');
      const albumsRes = await api.get('/albums', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const albumList = Array.isArray(albumsRes.data) ? albumsRes.data : [];

      const memoryResults = await Promise.all(
        albumList.map((album) =>
          api.get(`/albums/${album._id}/memories`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        )
      );

      const albumsWithCount = albumList.map((album, index) => ({
        ...album,
        memoryCount: memoryResults[index]?.data?.memories?.length || 0
      }));

      setAlbums(albumsWithCount);
    } catch (err) {
      console.error('Load albums error:', err);
      setError('Không thể tải danh sách album.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, []);

  const filteredAlbums = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return albums;
    return albums.filter((album) =>
      (album.title || '').toLowerCase().includes(value) ||
      (album.description || '').toLowerCase().includes(value)
    );
  }, [albums, search]);

  const openCreateModal = () => {
    setEditingAlbum(null);
    setForm({ title: '', description: '' });
    setShowModal(true);
  };

  const openEditModal = (album) => {
    setEditingAlbum(album);
    setForm({ title: album.title || '', description: album.description || '' });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingAlbum(null);
    setForm({ title: '', description: '' });
  };

  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) {
      alert('Tên album không được để trống.');
      return;
    }

    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      await api.post('/albums', { title, description: form.description.trim() }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      closeModal();
      fetchAlbums();
    } catch (err) {
      console.error('Create album error:', err);
      alert(err.response?.data?.message || 'Không thể tạo album.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditAlbum = async (e) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) {
      alert('Tên album không được để trống.');
      return;
    }

    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      await api.put(`/albums/${editingAlbum._id}`, {
        title,
        description: form.description.trim()
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      closeModal();
      fetchAlbums();
    } catch (err) {
      console.error('Update album error:', err);
      alert(err.response?.data?.message || 'Không thể cập nhật album.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAlbum = async (albumId) => {
    const confirmed = window.confirm('Bạn có chắc muốn xóa album này?');
    if (!confirmed) return;

    try {
      const token = localStorage.getItem('token');
      await api.delete(`/albums/${albumId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAlbums();
    } catch (err) {
      console.error('Delete album error:', err);
      alert(err.response?.data?.message || 'Không thể xóa album.');
    }
  };

  return (
    <div className="albums-page">
      <div className="page-header-row">
        <div>
          <p className="page-kicker">MemoryVerse</p>
          <h1>Albums</h1>
          <p className="page-description">Lưu giữ những ký ức của bạn theo từng bộ sưu tập.</p>
        </div>
        <button type="button" className="btn-primary" onClick={openCreateModal}>+ Tạo Album</button>
      </div>

      <div className="albums-toolbar">
        <div className="search-box">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Tìm kiếm album..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="state-box">Đang tải album...</div>
      ) : error ? (
        <div className="state-box error-state">
          <p>{error}</p>
          <button type="button" className="btn-primary" onClick={fetchAlbums}>Thử lại</button>
        </div>
      ) : filteredAlbums.length === 0 ? (
        <div className="state-box empty-state-box">
          <p>{search ? 'Không tìm thấy album phù hợp.' : 'Bạn chưa có album nào.'}</p>
          {!search && (
            <button type="button" className="btn-primary" onClick={openCreateModal}>Tạo album đầu tiên</button>
          )}
        </div>
      ) : (
        <div className="album-grid-page">
          {filteredAlbums.map((album) => (
            <div key={album._id} className="album-card-page">
              <div className="album-cover-page">
                {album.coverImage ? (
                  <img src={`${SERVER_URL}${album.coverImage}`} alt={album.title} />
                ) : (
                  <div className="album-placeholder">📁</div>
                )}
              </div>

              <div className="album-card-page-content">
                <div className="album-card-top-actions">
                  <button type="button" className="mini-action-btn" onClick={() => openEditModal(album)}>✏️</button>
                  <button type="button" className="mini-action-btn danger" onClick={() => handleDeleteAlbum(album._id)}>🗑️</button>
                </div>

                <h3>{album.title}</h3>
                <p className="album-description">{album.description || 'Không có mô tả'}</p>

                <div className="album-meta-row">
                  <span>{album.memoryCount || 0} memories</span>
                  <span>{formatDate(album.createdAt)}</span>
                </div>

                <button type="button" className="album-view-btn" onClick={() => navigate(`/albums/${album._id}`)}>
                  Xem album →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <AlbumModal
          mode={editingAlbum ? 'edit' : 'create'}
          form={form}
          setForm={setForm}
          onClose={closeModal}
          onSubmit={editingAlbum ? handleEditAlbum : handleCreateAlbum}
          submitting={submitting}
        />
      )}
    </div>
  );
};

export default AlbumsPage;
