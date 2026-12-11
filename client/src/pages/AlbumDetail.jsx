import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import MemoryUpload from '../components/MemoryUpload';
import MemoryList from '../components/MemoryList';
import MemoryModal from '../components/MemoryModal';
import FamilyTreeSection from '../components/FamilyTreeSection';
import AISection from '../components/AISection';

const AlbumDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [album, setAlbum] = useState(null);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('timeline');
  const [timelineSortMode, setTimelineSortMode] = useState('upload');

  const [selectedMemory, setSelectedMemory] = useState(null);
  const [story, setStory] = useState('');
  const [generatingStory, setGeneratingStory] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);

  const fetchMemories = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await api.get(`/albums/${id}/memories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAlbum(res.data.album);
      setMemories(res.data.memories);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 404) navigate('/profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories();
  }, [id]);

  const handleFileUpload = async (file, fileType) => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileType', fileType);

    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      await api.post(`/albums/${id}/memories`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      await fetchMemories();
    } catch (err) {
      console.error(err);
      alert('Tải ảnh lên thất bại');
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateStory = async () => {
    setGeneratingStory(true);
    try {
      const token = localStorage.getItem('token');
      const res = await api.post(`/ai/story/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStory(res.data.story);
    } catch (error) {
      alert('Lỗi khi tạo hồi ký: ' + (error.response?.data?.message || 'Có lỗi xảy ra'));
    } finally {
      setGeneratingStory(false);
    }
  };

  const handleChatSubmit = async (event) => {
    event.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = { role: 'user', content: chatInput };
    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput('');
    setIsChatting(true);

    try {
      const token = localStorage.getItem('token');
      const res = await api.post(`/ai/chat/${id}`, { question: userMessage.content }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChatMessages((prev) => [...prev, { role: 'ai', content: res.data.answer }]);
    } catch (error) {
      setChatMessages((prev) => [...prev, { role: 'ai', content: 'Lỗi: Không thể kết nối với hệ thống bộ nhớ AI.' }]);
    } finally {
      setIsChatting(false);
    }
  };

  if (loading) {
    return <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>Đang tải...</div>;
  }

  return (
    <div className="layout-container">
      <aside className="glass-card sidebar" style={{ width: '260px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div>
          <button
            onClick={() => navigate('/profile')}
            className="btn-outline"
            style={{ width: '100%', marginBottom: '16px', justifyContent: 'flex-start', border: '1px solid rgba(168, 139, 119, 0.2)' }}
          >
            🔙 Quay Lại
          </button>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button onClick={() => setActiveTab('timeline')} className={`btn-outline ${activeTab === 'timeline' ? 'active' : ''}`} style={{ width: '100%', justifyContent: 'flex-start' }}>
              ⏳ Dòng Thời Gian
            </button>
            <button onClick={() => setActiveTab('family')} className={`btn-outline ${activeTab === 'family' ? 'active' : ''}`} style={{ width: '100%', justifyContent: 'flex-start' }}>
              🌳 Sơ Đồ Gia Đình
            </button>
            <button onClick={() => setActiveTab('map')} className={`btn-outline ${activeTab === 'map' ? 'active' : ''}`} style={{ width: '100%', justifyContent: 'flex-start' }}>
              🗺️ Địa Điểm
            </button>
            <button onClick={() => setActiveTab('chat')} className={`btn-outline ${activeTab === 'chat' ? 'active' : ''}`} style={{ width: '100%', justifyContent: 'flex-start' }}>
              💬 Trò Chuyện AI
            </button>
            <button onClick={() => setActiveTab('story')} className={`btn-outline ${activeTab === 'story' ? 'active' : ''}`} style={{ width: '100%', justifyContent: 'flex-start' }}>
              📖 Cuốn Hồi Ký
            </button>
          </div>
        </div>

        <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(168, 139, 119, 0.2)', paddingTop: '16px', fontSize: '12px', color: 'var(--text-secondary)' }}>
          <p>Hành trình lưu giữ bởi</p>
          <p style={{ fontWeight: 'bold', color: 'var(--primary-brown)' }}>MemoryVerse</p>
        </div>
      </aside>

      <main className="glass-card main-content" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '36px', fontWeight: '900', marginBottom: '8px', color: 'var(--primary-brown)' }}>{album?.title}</h2>
            <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>{album?.description || 'Hành trình chưa có mô tả'}</p>
          </div>

          <MemoryUpload onUpload={handleFileUpload} uploading={uploading} />
        </div>

        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '8px' }}>
          {activeTab === 'timeline' && (
            <MemoryList
              memories={memories}
              onOpenMemory={setSelectedMemory}
              timelineSortMode={timelineSortMode}
              setTimelineSortMode={setTimelineSortMode}
            />
          )}

          {activeTab === 'family' && <FamilyTreeSection albumId={id} />}

          {activeTab === 'map' && (
            <div style={{ padding: '24px', background: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid rgba(168, 139, 119, 0.15)', boxShadow: 'var(--shadow-soft)' }}>
              <h3 style={{ fontSize: '24px', marginBottom: '8px', color: 'var(--primary-brown)' }}>🗺️ Địa Điểm Ký Ức</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Danh sách địa điểm gắn với hành trình {album?.title}</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                {memories.filter((memory) => memory.location).length === 0 ? (
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Chưa có địa điểm nào được lưu. Hãy chỉnh sửa kỷ niệm để thêm địa điểm.</p>
                ) : (
                  memories.filter((memory) => memory.location).map((memory, index) => (
                    <div key={`${memory._id || index}`} style={{ padding: '16px', background: '#FCFBF9', border: '1px solid rgba(168, 139, 119, 0.2)', borderRadius: '8px' }}>
                      <div style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--primary-brown)' }}>📍 {memory.location}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>Kỷ niệm: {memory.title || 'Không tiêu đề'}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {(activeTab === 'story' || activeTab === 'chat') && (
            <AISection
              story={story}
              generatingStory={generatingStory}
              onGenerateStory={handleGenerateStory}
              chatMessages={chatMessages}
              chatInput={chatInput}
              setChatInput={setChatInput}
              isChatting={isChatting}
              onSendChat={handleChatSubmit}
              showChat={activeTab === 'chat'}
            />
          )}
        </div>
      </main>

      {selectedMemory && (
        <MemoryModal
          memory={selectedMemory}
          onClose={() => setSelectedMemory(null)}
          onSave={async (updatedMemory) => {
            const token = localStorage.getItem('token');
            await api.put(`/memories/${updatedMemory._id}`, {
              title: updatedMemory.title,
              memoryDate: updatedMemory.memoryDate,
              location: updatedMemory.location
            }, { headers: { Authorization: `Bearer ${token}` } });
            setMemories((prev) => prev.map((memory) => memory._id === updatedMemory._id ? { ...memory, ...updatedMemory } : memory));
            setSelectedMemory(null);
          }}
          onDelete={async (memoryId) => {
            if (!window.confirm('Bạn có chắc muốn xóa vĩnh viễn kỷ niệm này?')) return;
            const token = localStorage.getItem('token');
            await api.delete(`/memories/${memoryId}`, { headers: { Authorization: `Bearer ${token}` } });
            setMemories((prev) => prev.filter((memory) => memory._id !== memoryId));
            setSelectedMemory(null);
          }}
        />
      )}
    </div>
  );
};

export default AlbumDetail;
