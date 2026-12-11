import api from './api';

export const updateMemoryFavorite = async (memory, isFavorite) => {
  const response = await api.put(`/memories/${memory._id}`, {
    title: memory.title || '',
    memoryDate: memory.memoryDate,
    location: memory.location || '',
    isFavorite
  });
  return response.data;
};

export const getMemoryTitle = (memory) => memory.title || (
  memory.fileType === 'audio' ? 'Đoạn ghi âm' :
    memory.fileType === 'video' ? 'Video ký ức' :
      memory.fileType === 'letter' ? 'Thư tay' : 'Kỷ niệm'
);

export const formatMemoryDate = (value) => {
  if (!value) return 'Chưa có ngày';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Chưa có ngày' : date.toLocaleDateString('vi-VN');
};
