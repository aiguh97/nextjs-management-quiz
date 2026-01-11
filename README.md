# Quiz App - Full Stack

A full-featured quiz application with Next.js frontend and Express.js backend, featuring authentication, admin dashboard, and support for text, image, and audio questions.

## Architecture

- **Frontend**: Next.js 16 with TypeScript
- **Backend**: Express.js with TypeScript
- **Database**: MongoDB
- **Cache**: Redis
- **Message Queue**: RabbitMQ
- **Authentication**: JWT with HTTP-only cookies

## Features

### Authentication
- User registration and login
- Role-based access control (Admin/User)
- Secure JWT authentication with HTTP-only cookies
- Session storage in Redis
- Default admin account: `admin@quiz.com` / `admin123`

### Admin Dashboard
- Create and manage quizzes
- Add questions with multiple types:
  - Text questions
  - Image questions (upload or URL)
  - Audio questions (upload or URL)
- Multiple choice answers with validation
- Set time limits for quizzes
- Toggle quiz active/inactive status
- Delete quizzes and questions

### User Interface
- Browse available quizzes
- Take quizzes with countdown timer
- Real-time progress tracking
- Navigate between questions
- Submit and view results immediately
- Async processing of quiz submissions

### Technical Features
- Monorepo structure with separate backend
- TypeScript for full type safety
- MongoDB for flexible data storage
- Redis for session management and caching
- RabbitMQ for async quiz processing and notifications
- File upload with base64 encoding
- RESTful API design
- Responsive design with Tailwind CSS v4
- shadcn/ui components

## Getting Started

### Quick Start with Docker (Recommended)

1. **Start infrastructure services:**
```bash
docker-compose up -d
```

This will start MongoDB, Redis, and RabbitMQ automatically.

2. **Setup Backend:**
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Backend runs on `http://localhost:5000`

3. **Setup Frontend:**
```bash
# From root directory
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`

4. **Seed Database (Optional):**
```bash
cd backend
npm run seed
```

This creates admin and test user accounts with sample quiz data.

### Manual Setup

See [SETUP.md](SETUP.md) for detailed manual installation instructions.

## Project Structure

```
.
├── app/                    # Next.js app directory
│   ├── admin/             # Admin pages
│   ├── quiz/              # User quiz pages
│   └── page.tsx           # Login page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── ...               # Feature components
├── lib/                   # Utilities and API client
│   ├── api.ts            # API client for backend
│   └── utils.ts          # Helper functions
├── backend/               # Express.js backend
│   ├── src/
│   │   ├── config/       # Database, Redis, RabbitMQ config
│   │   ├── controllers/  # Request handlers
│   │   ├── models/       # MongoDB schemas
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Auth middleware
│   │   ├── workers/      # RabbitMQ workers
│   │   └── server.ts     # Express server
│   └── package.json
└── docker-compose.yml     # Infrastructure services
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Quizzes
- `GET /api/quizzes` - Get all active quizzes (cached)
- `GET /api/quizzes/:id` - Get quiz by ID (cached)
- `POST /api/quizzes` - Create quiz (Admin only)
- `PUT /api/quizzes/:id` - Update quiz (Admin only)
- `DELETE /api/quizzes/:id` - Delete quiz (Admin only)

### Questions
- `GET /api/questions/quiz/:quizId` - Get questions for quiz
- `POST /api/questions` - Create question (Admin only)
- `PUT /api/questions/:id` - Update question (Admin only)
- `DELETE /api/questions/:id` - Delete question (Admin only)

### Quiz Attempts
- `POST /api/attempts/submit` - Submit quiz (async via RabbitMQ)
- `GET /api/attempts/history` - Get user's attempt history
- `GET /api/attempts/quiz/:quizId` - Get attempts for specific quiz

### File Upload
- `POST /api/upload` - Upload image or audio file

## Environment Variables

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Backend (.env)
```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb://localhost:27017/quiz-app
REDIS_HOST=localhost
REDIS_PORT=6379
RABBITMQ_URL=amqp://localhost:5672

JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:3000
```

## Redis Usage

- **Session Storage**: Store JWT tokens and user sessions
- **Caching**: Cache quiz data with 5-minute TTL
- **Token Blacklist**: Invalidate tokens on logout

## RabbitMQ Queues

- **quiz_submissions**: Process quiz answers asynchronously
- **notifications**: Send completion notifications to users

## Database Schema

### Users Collection
```javascript
{
  email: String,
  password: String (hashed with bcrypt),
  name: String,
  role: "admin" | "user",
  createdAt: Date
}
```

### Quizzes Collection
```javascript
{
  title: String,
  description: String,
  timeLimit: Number (seconds),
  isActive: Boolean,
  createdBy: ObjectId (User),
  createdAt: Date,
  updatedAt: Date
}
```

### Questions Collection
```javascript
{
  quizId: ObjectId (Quiz),
  questionText: String,
  questionType: "text" | "image" | "audio",
  mediaUrl: String,
  answers: [
    {
      text: String,
      isCorrect: Boolean
    }
  ],
  order: Number,
  createdAt: Date
}
```

### Quiz Attempts Collection
```javascript
{
  userId: ObjectId (User),
  quizId: ObjectId (Quiz),
  answers: [
    {
      questionId: ObjectId,
      selectedAnswerIndex: Number
    }
  ],
  score: Number,
  totalQuestions: Number,
  completedAt: Date,
  timeSpent: Number (seconds)
}
```

## File Upload

The app supports two methods for adding media:
1. **Direct file upload**: Files are converted to base64 and stored in MongoDB
2. **External URL**: Paste URL to hosted media files

**Supported formats:**
- Images: JPEG, PNG, GIF, WebP, SVG
- Audio: MP3, WAV, OGG, M4A

**Maximum file size:** 10MB

## Usage

### Admin Workflow
1. Login with admin credentials
2. Click "Create Quiz" from dashboard
3. Enter quiz title, description, and time limit
4. Click "Manage Questions" on the quiz card
5. Add questions with text/image/audio
6. Add at least 2 answer options per question
7. Mark correct answer(s) with checkbox
8. Toggle quiz active status when ready

### User Workflow
1. Register a new account or login
2. Browse available quizzes on dashboard
3. Click "Start Quiz" on desired quiz
4. Answer questions (timer starts automatically)
5. Navigate with Previous/Next buttons
6. Click "Submit Quiz" when finished
7. View results immediately

## Development

### Backend Development
```bash
cd backend
npm run dev  # Start with nodemon (auto-reload)
npm run build  # Build TypeScript
npm start  # Production server
npm run seed  # Seed database with sample data
```

### Frontend Development
```bash
npm run dev  # Start Next.js dev server
```

### Access Services

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- RabbitMQ Management: http://localhost:15672 (admin/admin)
- MongoDB: localhost:27017

## Deployment

### Backend Deployment

Recommended platforms:
- Railway.app
- Render.com
- Fly.io
- AWS EC2

Use managed services for production:
- MongoDB: MongoDB Atlas
- Redis: Redis Cloud or Upstash
- RabbitMQ: CloudAMQP

### Frontend Deployment

Deploy to Vercel (recommended):
```bash
vercel
```

Update environment variables:
- Set `NEXT_PUBLIC_API_URL` to your backend URL

## Troubleshooting

### Backend can't connect to services
```bash
# Check if services are running
docker-compose ps

# View logs
docker-compose logs mongodb
docker-compose logs redis
docker-compose logs rabbitmq

# Restart services
docker-compose restart
```

### Port already in use
```bash
# Find and kill process using port
lsof -i :5000  # or :3000
kill -9 <PID>
```

### CORS errors
- Ensure `FRONTEND_URL` in backend .env matches your frontend URL
- Check backend CORS configuration in `server.ts`

## Tech Stack

- **Frontend Framework**: Next.js 16 with App Router
- **Backend Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Cache**: Redis with ioredis
- **Message Queue**: RabbitMQ with amqplib
- **Authentication**: JWT with bcryptjs
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Form Management**: React Hook Form
- **Validation**: Zod

## License

MIT

## Support

For issues and questions, please check the [SETUP.md](SETUP.md) guide or create an issue.

Default credentials for testing:
- **Admin**: admin@quiz.com / admin123
- **User**: user@quiz.com / user123
