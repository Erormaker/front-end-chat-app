# ChatApp - Full Stack Chat Application

A production-ready full-stack chat application with real-time messaging, video feed, and social features. Built with **React + Vite** frontend and **Spring Boot** backend with **MySQL**.

## ✨ Features

### 💬 Real-Time Chat
- One-to-one and group messaging
- Text, image, video, audio, PDF support
- Typing indicators, read receipts, online status
- Message reactions, edit, delete, pin, star, reply

### 🎬 Video Feed (YouTube Shorts Style)
- Upload, edit, delete videos (MP4, MOV, WebM up to 500MB)
- Like, comment, share videos
- Infinite scroll feed with search and categories

### 👥 Social System
- Friend requests, accept, reject, remove
- Block and unblock users
- Global search for users, chats, videos

### 🔐 Security
- JWT authentication with refresh tokens
- BCrypt password encryption
- Role-based access (USER, ADMIN)
- Spring Security with CORS protection

### 📊 Admin Dashboard
- User management (delete, suspend)
- Video moderation
- Platform analytics and reports

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite 6, Tailwind CSS 3, DaisyUI 4 |
| State | TanStack Query, React Context |
| Routing | React Router DOM 7 |
| Real-time | Socket.IO Client, WebSocket STOMP |
| Backend | Java 21, Spring Boot 3.4, Spring Security |
| Database | MySQL with Spring Data JPA/Hibernate |
| Auth | JWT (jjwt), BCrypt |
| Storage | Cloudinary (images + videos) |
| Build | Maven (backend), npm/Vite (frontend) |

---

## 📁 Project Structure

```
Chat-App/
├── frontend/                # React + Vite
│   ├── src/
│   │   ├── api/             # Axios instance with JWT interceptors
│   │   ├── components/      # Reusable UI components
│   │   │   ├── common/      # Button, Input, Modal, Avatar
│   │   │   ├── chat/        # Chat-specific components
│   │   │   ├── video/       # Video feed components
│   │   │   └── layout/      # MainLayout, Sidebar, Navbar
│   │   ├── context/         # Auth, Theme, Socket providers
│   │   ├── pages/           # 14 page components
│   │   └── utils/           # Helpers and constants
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/                 # Spring Boot + Maven
│   └── src/main/java/com/chatapp/
│       ├── config/          # Security, WebSocket, Cloudinary
│       ├── controller/      # 7 REST controllers
│       ├── dto/             # Request/Response DTOs
│       ├── entity/          # 13 JPA entities
│       ├── enums/           # 6 enumerations
│       ├── exception/       # Global exception handler
│       ├── mapper/          # Entity-DTO mappers
│       ├── repository/      # 13 JPA repositories
│       ├── security/        # JWT filter, service, UserDetails
│       └── service/         # 6 service classes
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Java 21+
- Maven 3.8+
- MySQL 8+

### Backend Setup

1. **Create MySQL database:**
```sql
CREATE DATABASE chatapp;
```

2. **Configure `backend/src/main/resources/application.yml`:**
   - Update MySQL credentials
   - Add your Cloudinary credentials

3. **Run the backend:**
```bash
cd backend
mvn spring-boot:run
```
Backend starts at `http://localhost:8080`

### Frontend Setup

1. **Install dependencies:**
```bash
cd frontend
npm install
```

2. **Configure `.env`:**
```
VITE_API_URL=http://localhost:8080/api
VITE_WS_URL=http://localhost:8080/ws
```

3. **Start dev server:**
```bash
npm run dev
```
Frontend starts at `http://localhost:5173`

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/search?query=` | Search users |
| GET | `/api/users/{id}` | Get user by ID |
| PUT | `/api/users/profile` | Update profile |
| POST | `/api/users/upload-avatar` | Upload profile picture |
| PUT | `/api/users/change-password` | Change password |

### Friends
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/friends` | Get friends list |
| GET | `/api/friends/requests` | Get pending requests |
| POST | `/api/friends/request/{id}` | Send friend request |
| POST | `/api/friends/accept/{id}` | Accept request |
| POST | `/api/friends/block/{id}` | Block user |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/chats` | Get user's chats |
| POST | `/api/chats/private/{friendId}` | Create private chat |
| POST | `/api/chats/group` | Create group chat |
| POST | `/api/chats/messages` | Send message |
| GET | `/api/chats/{chatId}/messages` | Get messages (paginated) |

### Videos
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/videos/feed` | Get video feed (paginated) |
| POST | `/api/videos` | Upload video |
| POST | `/api/videos/{id}/like` | Toggle like |
| POST | `/api/videos/{id}/comment` | Add comment |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Platform stats |
| GET | `/api/admin/users` | All users |
| PUT | `/api/admin/users/{id}/suspend` | Toggle suspend |
| GET | `/api/admin/reports` | View reports |

---

## 🗄 Database Schema

**16 tables** with proper foreign keys:
`users`, `refresh_tokens`, `friend_requests`, `friendships`, `blocked_users`, `chats`, `chat_members`, `chat_admins`, `messages`, `message_reactions`, `videos`, `video_likes`, `video_comments`, `notifications`, `reports`

---

## 🌐 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Deploy dist/ folder to Vercel
```

### Backend → Render/Railway
- Set environment variables for MySQL and Cloudinary
- Deploy as Docker container or JAR

### Environment Variables (Backend)
```
SPRING_DATASOURCE_URL=jdbc:mysql://host:3306/chatapp
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=****
APP_JWT_SECRET=your-base64-secret
APP_CLOUDINARY_CLOUD_NAME=your-cloud
APP_CLOUDINARY_API_KEY=your-key
APP_CLOUDINARY_API_SECRET=your-secret
```

---

## 📄 License

MIT
