import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const quickPrompts = [
  'Tóm tắt những ký ức trong album này.',
  'Giúp tôi viết một chú thích ngắn cho những ký ức này.',
  'Kể một câu chuyện ấm áp từ album này.',
  'Những địa điểm nào xuất hiện trong các ký ức này?'
];

const AIPage = () => {
  const navigate = useNavigate();
  const [albums, setAlbums] = useState([]);
  const [albumId, setAlbumId] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingAlbums, setLoadingAlbums] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const fetchAlbums = async () => {
    try {
      setLoadingAlbums(true);
      setError('');
      const response = await api.get('/albums');
      const albumList = Array.isArray(response.data) ? response.data : [];
      setAlbums(albumList);
      setAlbumId((current) => current || albumList[0]?._id || '');
    } catch (err) {
      console.error('Load AI albums error:', err);
      setError('Không thể tải album cho trợ lý AI.');
    } finally {
      setLoadingAlbums(false);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, []);

  const handleSend = async (event) => {
    event.preventDefault();
    const question = input.trim();
    if (!question || !albumId || sending) return;

    setMessages((previous) => [...previous, { role: 'user', content: question }]);
    setInput('');
    setSending(true);
    setError('');

    try {
      const response = await api.post(`/ai/chat/${albumId}`, { question });
      setMessages((previous) => [...previous, { role: 'assistant', content: response.data.answer }]);
    } catch (err) {
      console.error('AI chat error:', err);
      setMessages((previous) => [...previous, { role: 'assistant', content: 'AI hiện chưa thể trả lời. Vui lòng thử lại sau.' }]);
      setError(err.response?.data?.message || 'Không thể kết nối với AI.');
    } finally {
      setSending(false);
    }
  };

  if (loadingAlbums) return <div className="state-box">Đang chuẩn bị AI Assistant...</div>;
  if (error && albums.length === 0) return <div className="state-box error-state"><p>{error}</p><button type="button" className="btn-primary" onClick={fetchAlbums}>Thử lại</button></div>;

  return (
    <div className="ai-page">
      <div className="page-header-row">
        <div>
          <p className="page-kicker">MemoryVerse Intelligence</p>
          <h1>AI Assistant</h1>
          <p className="page-description">Hỏi về những ký ức trong album đã chọn.</p>
        </div>
        <label className="ai-album-picker"><span>Album context</span><select value={albumId} onChange={(event) => { setAlbumId(event.target.value); setMessages([]); setError(''); }} disabled={albums.length === 0}>{albums.map((album) => <option key={album._id} value={album._id}>{album.title}</option>)}</select></label>
      </div>

      {error && <div className="ai-inline-error">{error}<button type="button" onClick={() => setError('')}>✕</button></div>}

      {albums.length === 0 ? <div className="state-box empty-state-box"><p>Bạn cần có ít nhất một album để trò chuyện với AI.</p><button type="button" className="btn-primary" onClick={() => navigate('/albums')}>Mở Albums</button></div> : (
        <section className="ai-chat-panel">
          <div className="ai-message-list">
            {messages.length === 0 && <div className="ai-chat-empty"><div>✦</div><h2>Hỏi AI về hành trình của bạn</h2><p>AI chỉ sử dụng các ký ức thuộc album bạn đã chọn.</p><div className="ai-quick-prompts">{quickPrompts.map((prompt) => <button type="button" key={prompt} onClick={() => setInput(prompt)}>{prompt}</button>)}</div></div>}
            {messages.map((message, index) => <div key={`${message.role}-${index}`} className={`ai-message ${message.role === 'user' ? 'user' : 'assistant'}`}><span>{message.role === 'user' ? 'Bạn' : 'Memory AI'}</span><p>{message.content}</p></div>)}
            {sending && <div className="ai-message assistant"><span>Memory AI</span><p>AI đang suy nghĩ...</p></div>}
          </div>
          <form className="ai-chat-form" onSubmit={handleSend}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Hỏi về album này..." aria-label="Câu hỏi cho AI" disabled={sending} /><button type="submit" className="btn-primary" disabled={sending || !input.trim()}>{sending ? 'Đang gửi...' : 'Gửi'}</button></form>
        </section>
      )}
    </div>
  );
};

export default AIPage;
