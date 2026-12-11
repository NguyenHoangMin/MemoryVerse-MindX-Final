const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const createToken = (user) => jwt.sign(
  { userId: user._id.toString(), role: user.role },
  process.env.JWT_SECRET || 'secret_key',
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

exports.register = async (req, res) => {
  try {
    const full_name = String(req.body.full_name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!full_name || !email || password.length < 6) {
      return res.status(400).json({ message: 'Họ tên, email và mật khẩu tối thiểu 6 ký tự là bắt buộc.' });
    }
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email đã tồn tại trong hệ thống.' });
    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password_hash, full_name });
    res.status(201).json({ message: 'Đăng ký thành công', token: createToken(user), user: publicUser(user) });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Lỗi server khi đăng ký.' });
  }
};

exports.login = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(400).json({ message: 'Email hoặc mật khẩu không đúng.' });
    }
    res.json({ message: 'Đăng nhập thành công', token: createToken(user), user: publicUser(user) });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Lỗi server khi đăng nhập.' });
  }
};

const publicUser = (user) => ({ id: user._id, email: user.email, full_name: user.full_name, role: user.role, avatar_url: user.avatar_url, bio: user.bio });

exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password_hash');
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng.' });
    res.json(user);
  } catch (error) { res.status(500).json({ message: 'Lỗi server khi lấy thông tin cá nhân.' }); }
};
