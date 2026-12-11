const Album = require('../models/album.model');
const Memory = require('../models/memory.model');
const fs = require('fs');
const path = require('path');

const removeStoredFile = (fileUrl) => {
  if (!fileUrl) return;
  const relative = fileUrl.replace(/^\/uploads\//, '');
  const filePath = path.join(__dirname, '../../uploads', relative);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
};

exports.createAlbum = async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const description = String(req.body.description || '').trim();
    if (!title) return res.status(400).json({ message: 'Tên album không được để trống.' });
    const album = await Album.create({ title, description, ownerId: req.user.userId });
    res.status(201).json(album);
  } catch (error) { console.error(error); res.status(500).json({ message: 'Lỗi server khi tạo album.' }); }
};

exports.getAlbums = async (req, res) => {
  try { res.json(await Album.find({ ownerId: req.user.userId }).sort({ createdAt: -1 })); }
  catch (error) { res.status(500).json({ message: 'Lỗi server khi lấy danh sách album.' }); }
};

exports.getMemories = async (req, res) => {
  try {
    const album = await Album.findOne({ _id: req.params.albumId, ownerId: req.user.userId });
    if (!album) return res.status(404).json({ message: 'Không tìm thấy album.' });
    const memories = await Memory.find({ albumId: album._id }).sort({ memoryDate: -1, createdAt: -1 });
    res.json({ album, memories });
  } catch (error) { res.status(500).json({ message: 'Lỗi server khi lấy kỷ niệm.' }); }
};

exports.uploadMemory = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Vui lòng chọn file.' });
    const album = await Album.findOne({ _id: req.params.albumId, ownerId: req.user.userId });
    if (!album) { removeStoredFile(`/uploads/${req.file.filename}`); return res.status(404).json({ message: 'Không tìm thấy album.' }); }
    let fileType = req.body.fileType;
    if (!['image', 'video', 'audio', 'letter'].includes(fileType)) {
      if (req.file.mimetype.startsWith('video/')) fileType = 'video';
      else if (req.file.mimetype.startsWith('audio/')) fileType = 'audio';
      else fileType = 'image';
    }
    const memory = await Memory.create({
      albumId: album._id, ownerId: req.user.userId, fileUrl: `/uploads/${req.file.filename}`,
      fileType, title: String(req.body.title || req.file.originalname).trim(),
      memoryDate: req.body.memoryDate || Date.now(), location: String(req.body.location || '').trim()
    });
    if (!album.coverImage && fileType === 'image') { album.coverImage = memory.fileUrl; await album.save(); }
    res.status(201).json(memory);
  } catch (error) { console.error(error); res.status(500).json({ message: 'Lỗi server khi tải lên kỷ niệm.' }); }
};

exports.updateAlbum = async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    if (!title) return res.status(400).json({ message: 'Tên album không được để trống.' });
    const album = await Album.findOneAndUpdate({ _id: req.params.albumId, ownerId: req.user.userId }, { title, description: String(req.body.description || '').trim() }, { new: true, runValidators: true });
    if (!album) return res.status(404).json({ message: 'Không tìm thấy album.' });
    res.json(album);
  } catch (error) { res.status(500).json({ message: 'Lỗi server khi cập nhật album.' }); }
};

exports.deleteAlbum = async (req, res) => {
  try {
    const album = await Album.findOne({ _id: req.params.albumId, ownerId: req.user.userId });
    if (!album) return res.status(404).json({ message: 'Không tìm thấy album.' });
    const memories = await Memory.find({ albumId: album._id });
    memories.forEach(m => removeStoredFile(m.fileUrl));
    await Memory.deleteMany({ albumId: album._id });
    await album.deleteOne();
    res.json({ message: 'Đã xóa album và toàn bộ kỷ niệm.' });
  } catch (error) { res.status(500).json({ message: 'Lỗi server khi xóa album.' }); }
};

exports.updateMemory = async (req, res) => {
  try {
    const update = {
      title: String(req.body.title || '').trim(),
      memoryDate: req.body.memoryDate || Date.now(),
      location: String(req.body.location || '').trim()
    };
    if (typeof req.body.isFavorite === 'boolean') update.isFavorite = req.body.isFavorite;

    const memory = await Memory.findOneAndUpdate(
      { _id: req.params.memoryId, ownerId: req.user.userId },
      update,
      { new: true, runValidators: true }
    );
    if (!memory) return res.status(404).json({ message: 'Không tìm thấy kỷ niệm.' });
    res.json(memory);
  } catch (error) { res.status(500).json({ message: 'Lỗi server khi cập nhật kỷ niệm.' }); }
};

exports.deleteMemory = async (req, res) => {
  try {
    const memory = await Memory.findOneAndDelete({ _id: req.params.memoryId, ownerId: req.user.userId });
    if (!memory) return res.status(404).json({ message: 'Không tìm thấy kỷ niệm.' });
    removeStoredFile(memory.fileUrl);
    res.json({ message: 'Đã xóa kỷ niệm.' });
  } catch (error) { res.status(500).json({ message: 'Lỗi server khi xóa kỷ niệm.' }); }
};
