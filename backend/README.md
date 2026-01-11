# Quiz App Backend

Backend API built with Express.js, MongoDB, Redis, and RabbitMQ.

## Features

- RESTful API with Express.js
- MongoDB for data persistence
- Redis for session storage and caching
- RabbitMQ for async processing (quiz submissions & notifications)
- JWT authentication with HTTP-only cookies
- Role-based access control (Admin/User)

## Prerequisites

- Node.js 18+
- MongoDB running on localhost:27017
- Redis running on localhost:6379
- RabbitMQ running on localhost:5672

## Quick Start

1. Install dependencies:
```bash
cd backend
npm install
```

2. Copy environment variables:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration

4. Start development server:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Quizzes (Admin only for CUD operations)
- `GET /api/quizzes` - Get all active quizzes
- `GET /api/quizzes/:id` - Get quiz by ID
- `POST /api/quizzes` - Create quiz (Admin)
- `PUT /api/quizzes/:id` - Update quiz (Admin)
- `DELETE /api/quizzes/:id` - Delete quiz (Admin)

### Questions (Admin only for CUD operations)
- `GET /api/questions/quiz/:quizId` - Get questions for quiz
- `POST /api/questions` - Create question (Admin)
- `PUT /api/questions/:id` - Update question (Admin)
- `DELETE /api/questions/:id` - Delete question (Admin)

### Quiz Attempts
- `POST /api/attempts/submit` - Submit quiz answers
- `GET /api/attempts/history` - Get user's attempt history
- `GET /api/attempts/quiz/:quizId` - Get attempts for specific quiz

## Architecture

### Redis Usage
- Session storage for authenticated users
- Caching quiz and question data (5 min TTL)
- Token blacklisting for logout

### RabbitMQ Queues
- `quiz_submissions` - Process quiz submissions asynchronously
- `notifications` - Send notifications when quiz completed

### Workers
- **Quiz Processor**: Calculates scores and saves attempts
- **Notification Processor**: Sends notifications to users

## Production Deployment

1. Build the project:
```bash
npm run build
```

2. Start production server:
```bash
npm start
```

3. Set `NODE_ENV=production` in environment variables

4. Use MongoDB Atlas, Redis Cloud, and CloudAMQP for managed services
