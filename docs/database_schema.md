# MongoDB Structure

## Users
- email: String, unique
- password_hash: String
- full_name: String
- avatar_url: String
- bio: String
- role: user | moderator | admin
- createdAt / updatedAt

## Albums
- title: String
- description: String
- ownerId: ObjectId → Users
- coverImage: String
- createdAt / updatedAt

## Memories
- albumId: ObjectId → Albums
- ownerId: ObjectId → Users
- fileUrl: String
- fileType: image | video | audio | letter
- title: String
- memoryDate: Date
- location: String
- extractedText: String
- createdAt / updatedAt

Quan hệ chính:
Users 1 — N Albums
Users 1 — N Memories
Albums 1 — N Memories
