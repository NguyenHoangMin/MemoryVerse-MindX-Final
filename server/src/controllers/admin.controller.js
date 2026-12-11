const User = require('../models/user.model');
const Album = require('../models/album.model');
const Memory = require('../models/memory.model');

exports.getStats = async (req, res) => {
  const [users, albums, memories] = await Promise.all([
    User.countDocuments(), Album.countDocuments(), Memory.countDocuments()
  ]);
  res.json({ users, albums, memories });
};

exports.getUsers = async (req, res) => {
  const users = await User.find().select('-password_hash').sort({ createdAt: -1 });
  res.json(users);
};

exports.updateUserRole = async (req, res) => {
  const { role } = req.body;
  if (!['user', 'moderator', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Vai trò không hợp lệ.' });
  }
  if (String(req.user.userId) === String(req.params.userId) && role !== 'admin') {
    return res.status(400).json({ message: 'Không thể tự hạ quyền tài khoản admin hiện tại.' });
  }
  const user = await User.findByIdAndUpdate(req.params.userId, { role }, { new: true }).select('-password_hash');
  if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng.' });
  res.json(user);
};
