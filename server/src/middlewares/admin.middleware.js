const User = require('../models/user.model');

module.exports = async function adminMiddleware(req, res, next) {
  try {
    const user = await User.findById(req.user.userId).select('role');
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền quản trị.' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Không thể kiểm tra quyền quản trị.' });
  }
};
