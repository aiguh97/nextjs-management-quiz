# Quiz App Setup Guide

Complete setup guide for the Quiz App with Next.js, Express.js, MongoDB, Redis, and RabbitMQ.

## Prerequisites

- Node.js 18 or higher
- Docker and Docker Compose (recommended for easy setup)
- npm or yarn

## Option 1: Quick Start with Docker (Recommended)

This will start MongoDB, Redis, and RabbitMQ automatically.

### 1. Start Infrastructure Services

```bash
# Start MongoDB, Redis, and RabbitMQ
docker-compose up -d

# Verify services are running
docker-compose ps
```

Services will be available at:
- MongoDB: `localhost:27017`
- Redis: `localhost:6379`
- RabbitMQ: `localhost:5672`
- RabbitMQ Management UI: `http://localhost:15672` (user: admin, pass: admin)

### 2. Setup Backend

```bash
cd backend
npm install

# Copy environment file
cp .env.example .env

# Start backend server
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Setup Frontend

```bash
# From root directory
npm install

# Start Next.js development server
npm run dev
```

Frontend will run on `http://localhost:3000`

### 4. Create Admin User

You can register through the UI, then manually update the user role in MongoDB:

```bash
# Connect to MongoDB
docker exec -it quiz-mongodb mongosh

# Switch to database
use quiz-app

# Update user role to admin
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { role: "admin" } }
)
```

## Option 2: Manual Setup

### 1. Install MongoDB

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu:**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

### 2. Install Redis

**macOS:**
```bash
brew install redis
brew services start redis
```

**Ubuntu:**
```bash
sudo apt-get update
sudo apt-get install redis-server
sudo systemctl start redis-server
```

### 3. Install RabbitMQ

**macOS:**
```bash
brew install rabbitmq
brew services start rabbitmq
```

**Ubuntu:**
```bash
sudo apt-get update
sudo apt-get install rabbitmq-server
sudo systemctl start rabbitmq-server
sudo rabbitmq-plugins enable rabbitmq_management
```

### 4. Continue with Backend and Frontend Setup

Follow steps 2-4 from Option 1 above.

## Environment Variables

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

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Testing the Setup

### 1. Check Backend Health

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-10T12:00:00.000Z"
}
```

### 2. Check Redis Connection

```bash
# Using redis-cli
redis-cli ping
# Should return: PONG

# Or using docker
docker exec -it quiz-redis redis-cli ping
```

### 3. Check RabbitMQ

Open browser: `http://localhost:15672`
- Username: `admin`
- Password: `admin`

You should see 2 queues:
- `quiz_submissions`
- `notifications`

### 4. Check MongoDB

```bash
# Using mongosh
mongosh
use quiz-app
show collections

# Or using docker
docker exec -it quiz-mongodb mongosh
```

## Troubleshooting

### Port Already in Use

If you get "port already in use" errors:

```bash
# Check what's using the port
lsof -i :5000  # or :3000, :27017, etc.

# Kill the process
kill -9 <PID>
```

### Docker Services Not Starting

```bash
# Stop all services
docker-compose down

# Remove volumes and start fresh
docker-compose down -v
docker-compose up -d
```

### Backend Can't Connect to Services

Make sure all services are running:

```bash
docker-compose ps

# Check logs
docker-compose logs mongodb
docker-compose logs redis
docker-compose logs rabbitmq
```

## Stopping Services

### Docker

```bash
# Stop services but keep data
docker-compose stop

# Stop and remove containers (keeps data)
docker-compose down

# Stop and remove everything including data
docker-compose down -v
```

### Manual Installation

```bash
# macOS
brew services stop mongodb-community
brew services stop redis
brew services stop rabbitmq

# Ubuntu
sudo systemctl stop mongod
sudo systemctl stop redis-server
sudo systemctl stop rabbitmq-server
```

## Production Deployment

### Managed Services (Recommended)

Instead of self-hosting, use managed services:

1. **MongoDB**: MongoDB Atlas (https://www.mongodb.com/cloud/atlas)
2. **Redis**: Redis Cloud (https://redis.com/cloud/overview/) or Upstash
3. **RabbitMQ**: CloudAMQP (https://www.cloudamqp.com/)

Update your `.env` file with the connection strings from these services.

### Deploy Backend

Backend can be deployed to:
- Railway.app
- Render.com
- Fly.io
- AWS EC2
- DigitalOcean Droplet

### Deploy Frontend

Frontend can be deployed to:
- Vercel (recommended for Next.js)
- Netlify
- AWS Amplify

Update `NEXT_PUBLIC_API_URL` to point to your deployed backend URL.
