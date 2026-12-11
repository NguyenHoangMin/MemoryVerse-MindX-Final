const express = require('express');
const path = require('path');
const multer = require('multer');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const albumController = require('../controllers/album.controller');
const aiController = require('../controllers/ai.controller');
const userController = require('../controllers/user.controller');
const adminController = require('../controllers/admin.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const adminMiddleware = require('../middlewares/admin.middleware');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads')),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /^(image|video|audio)\//.test(file.mimetype) || /\.(jpg|jpeg|png|gif|webp|mp4|mov|webm|mp3|wav|m4a|ogg|heic|heif)$/i.test(file.originalname);
    cb(allowed ? null : new Error('Định dạng file không được hỗ trợ.'), allowed);
  }
});

router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/me', authMiddleware, authController.getUserProfile);

router.post('/albums', authMiddleware, albumController.createAlbum);
router.get('/albums', authMiddleware, albumController.getAlbums);
router.get('/albums/:albumId/memories', authMiddleware, albumController.getMemories);
router.post('/albums/:albumId/memories', authMiddleware, upload.single('file'), albumController.uploadMemory);
router.put('/albums/:albumId', authMiddleware, albumController.updateAlbum);
router.delete('/albums/:albumId', authMiddleware, albumController.deleteAlbum);
router.put('/memories/:memoryId', authMiddleware, albumController.updateMemory);
router.delete('/memories/:memoryId', authMiddleware, albumController.deleteMemory);

router.post('/ai/ocr/:memoryId', authMiddleware, aiController.extractTextFromImage);
router.post('/ai/stt/:memoryId', authMiddleware, aiController.extractTextFromAudio);
router.post('/ai/story/:albumId', authMiddleware, aiController.generateStory);
router.post('/ai/chat/:albumId', authMiddleware, aiController.chatWithAI);

router.get('/users/profile', authMiddleware, userController.getProfile);
router.put('/users/profile', authMiddleware, userController.updateProfile);
router.post('/users/avatar', authMiddleware, upload.single('avatar'), userController.uploadAvatar);
router.put('/users/password', authMiddleware, userController.changePassword);

router.get('/admin/stats', authMiddleware, adminMiddleware, adminController.getStats);
router.get('/admin/users', authMiddleware, adminMiddleware, adminController.getUsers);
router.put('/admin/users/:userId/role', authMiddleware, adminMiddleware, adminController.updateUserRole);

module.exports = router;
