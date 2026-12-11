# MemoryVerse – MindX Web Full Stack Final Project

MemoryVerse là ứng dụng web lưu trữ và tái hiện ký ức cá nhân/gia đình. Dự án được xây dựng từ nền tảng MemoryVerse ban đầu và được chuẩn hóa để phù hợp với kiến thức Web Full Stack: React, REST API, Node.js/Express, MongoDB/Mongoose, JWT, CRUD, upload file và tích hợp Gemini AI.

## 1. Công nghệ

### Frontend
- React 18 + Vite
- React Router
- Axios
- React Hooks: useState, useEffect, useRef
- CSS thuần

### Backend
- Node.js
- Express.js
- REST API
- Mongoose + MongoDB
- JWT Authentication
- bcryptjs
- Multer
- Gemini API

## 2. Chức năng chính

### Người dùng
- Đăng ký / đăng nhập
- JWT Authentication
- Route bảo vệ
- Xem và chỉnh sửa profile
- Đổi mật khẩu
- Upload avatar
- Đăng xuất

### Quản lý ký ức
- Tạo / sửa / xóa Album
- Upload ảnh, video, audio
- Xem danh sách ký ức theo Album
- Sửa tiêu đề, ngày, địa điểm
- Xóa ký ức và file tương ứng
- Timeline
- Family Tree đơn giản bằng LocalStorage
- Memory Map

### AI
- OCR: đọc chữ từ hình ảnh
- STT: chuyển audio thành văn bản
- Generate Story: tạo hồi ký từ dữ liệu trong Album
- AI Chat: hỏi đáp dựa trên các ký ức của Album
- Kết quả OCR/STT được lưu vào MongoDB để Story/Chat có thể sử dụng lại

### Admin
- Dashboard thống kê người dùng, album, ký ức
- Xem danh sách người dùng
- Phân quyền user → moderator
- API admin được bảo vệ bằng JWT + middleware kiểm tra role

## 3. Kiến trúc

```text
React/Vite
    |
    | Axios / HTTP
    v
Node.js + Express REST API
    |
    +------ Mongoose ------> MongoDB
    |
    +------ Gemini API ----> AI
    |
    +------ Multer --------> server/uploads
```

## 4. Cài đặt

### Bước 1 – MongoDB Atlas
Tạo một cluster MongoDB Atlas, database user và cho phép IP của bạn trong Network Access.

Connection string có dạng:
`mongodb+srv://<database-user>:<database-password>@<cluster-name>.mongodb.net/memoryverse?retryWrites=true&w=majority&appName=MemoryVerse`

### Bước 2 – Backend

```bash
cd server
npm install
```

Tạo file `.env` dựa trên `.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/memoryverse
JWT_SECRET=your_long_secret
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key
```

Chạy:

```bash
npm run dev
```

Backend: `http://localhost:5000`

Health check: `http://localhost:5000/api/health`

### Bước 3 – Frontend

```bash
cd client
npm install
```

Tạo `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Chạy:

```bash
npm run dev
```

Frontend: `http://localhost:3000`

## 5. Tạo tài khoản Admin

Trong `server/.env` thêm:

```env
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin123456
ADMIN_NAME=MemoryVerse Admin
```

Sau đó chạy:

```bash
cd server
npm run create-admin
```

Có thể đăng nhập bằng tài khoản này và mở **Quản trị hệ thống**.

## 6. API chính

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Album / Memory
- `GET /api/albums`
- `POST /api/albums`
- `PUT /api/albums/:albumId`
- `DELETE /api/albums/:albumId`
- `GET /api/albums/:albumId/memories`
- `POST /api/albums/:albumId/memories`
- `PUT /api/memories/:memoryId`
- `DELETE /api/memories/:memoryId`

### User
- `GET /api/users/profile`
- `PUT /api/users/profile`
- `POST /api/users/avatar`
- `PUT /api/users/password`

### AI
- `POST /api/ai/ocr/:memoryId`
- `POST /api/ai/stt/:memoryId`
- `POST /api/ai/story/:albumId`
- `POST /api/ai/chat/:albumId`

### Admin
- `GET /api/admin/stats`
- `GET /api/admin/users`
- `PUT /api/admin/users/:userId/role`

## 7. Cấu trúc thư mục

```text
MemoryVerse/
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── utils/api.js
│       ├── App.jsx
│       └── index.css
├── server/
│   └── src/
│       ├── controllers/
│       ├── middlewares/
│       ├── models/
│       ├── routes/
│       └── server.js
├── docs/
└── README.md
```

## 8. Nội dung phù hợp để bảo vệ MindX

Khi demo, nên tập trung vào 6 phần:

1. React Components + Hooks + React Router.
2. Form và validation phía Frontend.
3. Axios gọi REST API.
4. Express Route → Middleware → Controller → Mongoose Model.
5. MongoDB lưu User / Album / Memory.
6. JWT Authentication + Upload file + Gemini API.

Không cần trình bày các kiến trúc AI offline/RAG/FAISS phức tạp nếu không sử dụng trong phiên bản final này.
