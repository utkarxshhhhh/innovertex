# Innovortex - Hackathon Hosting Platform

A comprehensive, production-ready Next.js application for hosting, managing, participating in, and judging hackathons. Built with TypeScript, tRPC, Prisma, and NextAuth.

## 🚀 Features

### For Organizers
- Create and manage hackathons with detailed event information
- Team and participant management
- Judge assignment and scoring oversight
- Real-time announcements and communication
- Analytics and leaderboard generation

### For Participants
- Browse and discover hackathons
- Team formation and collaboration tools
- Project submission workspace with file uploads
- Real-time notifications and updates
- Profile and portfolio management

### For Judges
- Structured evaluation system with custom rubrics
- Project review dashboard
- Collaborative scoring and feedback
- Assignment management

### For Mentors
- Mentor request queue
- Session scheduling
- Team guidance tools

## 🛠 Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Backend**: Next.js API Routes, tRPC for type-safe APIs
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js with JWT sessions
- **Styling**: Tailwind CSS v4, Radix UI components
- **Real-time**: Socket.IO for live updates
- **File Storage**: Local development, AWS S3 for production
- **Testing**: Jest, React Testing Library, Playwright
- **CI/CD**: GitHub Actions
- **Deployment**: Docker, Vercel

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 15+
- npm/yarn/pnpm

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd innovortex
npm install
```

### 2. Environment Setup

Copy the environment template:

```bash
cp .env.example .env
```

Update `.env` with your configuration:

```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/innovortex?schema=public"

# NextAuth.js
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# OAuth Providers (optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# File Storage
STORAGE_TYPE="local" # or "s3"
UPLOAD_DIR="./uploads"

# AWS S3 (if using S3 storage)
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="your-bucket-name"
```

### 3. Database Setup

Start PostgreSQL (using Docker Compose):

```bash
docker-compose up -d postgres
```

Or install PostgreSQL locally and create a database named `innovortex`.

Run database migrations and seed:

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 4. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

## 🧪 Testing

### Unit Tests
```bash
npm test
npm run test:watch
```

### E2E Tests
```bash
npm run test:e2e
```

## 📦 Database Schema

The application uses the following main entities:

- **User**: Participants, organizers, judges, mentors, and admins
- **Hackathon**: Event information and configuration
- **Team**: Team formation and member management
- **Submission**: Project submissions with files and metadata
- **Evaluation**: Judge scoring and feedback
- **Message**: Communication and announcements

## 🔐 Authentication & Authorization

The platform supports multiple authentication methods:

- Email/password with secure bcrypt hashing
- OAuth with Google and GitHub
- Role-based access control (RBAC)
- JWT sessions with NextAuth.js

### User Roles

- **PARTICIPANT**: Can join hackathons, form teams, submit projects
- **ORGANIZER**: Can create and manage hackathons, assign judges
- **JUDGE**: Can evaluate submissions and provide feedback
- **MENTOR**: Can provide guidance to teams
- **ADMIN**: Full platform access and user management

## 🌐 API Documentation

The application uses tRPC for type-safe API communication. Key router modules:

### Auth Router (`/api/trpc/auth`)
- `register`: User registration
- `me`: Get current user profile
- `updateProfile`: Update user information

### Hackathons Router (`/api/trpc/hackathons`)
- `list`: Browse hackathons with filtering
- `getBySlug`: Get hackathon details
- `create`: Create new hackathon (organizer only)
- `update`: Update hackathon (organizer only)
- `register`: Register for hackathon

## 🚀 Deployment

### Vercel Deployment

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Docker Deployment

Build and run with Docker:

```bash
# Build the image
docker build -t innovortex .

# Run with docker-compose
docker-compose up -d
```

### Environment Variables for Production

Ensure these are set in your production environment:

```env
NODE_ENV=production
DATABASE_URL=<production-database-url>
NEXTAUTH_SECRET=<strong-secret-key>
NEXTAUTH_URL=<your-domain>
# ... other production configs
```

## 🧩 Project Structure

```
innovortex/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts               # Database seeding
├── src/
│   ├── app/                  # Next.js app router pages
│   ├── components/           # Reusable UI components
│   ├── lib/                  # Utility functions and configs
│   ├── server/               # tRPC server setup
│   └── types/                # TypeScript type definitions
├── public/                   # Static assets
├── docker-compose.yml        # Local development services
└── README.md
```

## 🔧 Development Scripts

```bash
# Development
npm run dev                   # Start development server
npm run db:studio            # Open Prisma Studio

# Database
npm run db:generate          # Generate Prisma client
npm run db:push             # Push schema to database
npm run db:migrate          # Run migrations
npm run db:seed             # Seed database with sample data

# Testing
npm test                    # Run unit tests
npm run test:e2e           # Run E2E tests

# Code Quality
npm run lint               # Run ESLint
npm run format             # Format code with Prettier

# Production
npm run build              # Build for production
npm start                  # Start production server
```

## 🧪 Test Accounts

After running `npm run db:seed`, you can use these test accounts:

- **Admin**: admin@innovortex.com / admin123
- **Organizer**: organizer@innovortex.com / organizer123  
- **Judge**: judge@innovortex.com / judge123
- **Participant 1**: participant1@innovortex.com / participant123
- **Participant 2**: participant2@innovortex.com / participant123

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- Create an issue in the GitHub repository
- Check the documentation in the `/docs` folder
- Review the API documentation at `/api/docs` (when running locally)

## 🗺 Roadmap

- [ ] Mobile app with React Native
- [ ] Advanced analytics dashboard
- [ ] AI-powered project evaluation
- [ ] Integration with popular development tools
- [ ] Multi-language support
- [ ] Advanced notification system
