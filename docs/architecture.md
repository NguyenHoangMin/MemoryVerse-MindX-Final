# Kiến trúc MemoryVerse – MindX

```text
React/Vite
   ↓ Axios / HTTP
Express REST API
   ├── JWT Middleware
   ├── Controllers
   └── Mongoose Models
          ↓
       MongoDB

Express → Gemini API khi cần tính năng AI
Express → Multer → server/uploads khi upload file
```

Mục tiêu của kiến trúc là đơn giản, dễ hiểu và dễ bảo vệ trong môn Web Full Stack.
