# 🚀 Aura AI Agent - Enhanced Version

## Overview

Aura AI Agent is a comprehensive AI-powered task automation platform built with Next.js, TypeScript, and OpenRouter API. This enhanced version includes advanced features for enterprise-level AI automation workflows.

## ✨ Key Features

### 🔐 **User Authentication & Security**
- JWT-based authentication system
- Secure password hashing with bcrypt
- User registration and login
- Protected API routes
- Session management

### 📊 **Database & Persistence**
- SQLite database with Prisma ORM
- Complete data persistence for all features
- Comprehensive database schema
- Automatic migrations and seeding

### 🤖 **Advanced AI Model Selection**
- 6 different AI models available
- Free and premium model tiers
- Model selection based on user subscription
- Support for OpenRouter API models:
  - DeepSeek R1 (Free)
  - GPT-4o Mini (Free)
  - Claude 3.5 Sonnet (Premium)
  - GPT-4o (Premium)
  - Llama 3.1 70B (Free)
  - Gemini Pro 1.5 (Premium)

### 📋 **Enhanced Task Templates**
16 comprehensive task templates across multiple categories:

**Writing:**
- Email Writer
- Blog Post Writer
- Product Description Writer
- Resume Builder
- Business Plan Writer

**Analysis:**
- Code Reviewer
- Content Summarizer
- Legal Document Analyzer
- Financial Advisor
- Data Analyst
- Study Guide Creator

**Creative:**
- Creative Story Generator
- Social Media Manager
- Recipe Creator

**General:**
- Research Assistant
- Meeting Notes Organizer
- Language Translator
- Workout Planner
- Travel Planner

### 📤 **Export Functionality**
- Export task results in multiple formats:
  - PDF documents
  - DOCX files
  - Plain text (TXT)
  - JSON data
- Download management
- Export history tracking
- Automatic file cleanup

### ⏰ **Task Scheduling & Automation**
- Cron-based scheduling system
- 12 predefined scheduling patterns
- Custom cron expressions
- Automatic task execution
- Schedule management (start, stop, resume)
- Next run time calculation

### 👥 **Team Collaboration**
- Team creation and management
- Role-based access control (Owner, Admin, Member)
- Task sharing with permission levels
- Team member invitation system
- Collaborative task workflows

### 💳 **Payment Plans & Subscriptions**
Three subscription tiers with feature-based access:

**Free Plan ($0/month):**
- 10 tasks
- 1 team
- 2 schedules
- Basic AI models
- TXT/JSON export

**Pro Plan ($19.99/month):**
- 100 tasks
- 5 teams
- 20 schedules
- Premium AI models
- All export formats
- Priority support
- API access

**Enterprise Plan ($99.99/month):**
- Unlimited tasks
- Unlimited teams
- Unlimited schedules
- Premium AI models
- All export formats
- Priority support
- API access
- Custom templates

## 🏗️ Architecture

### Backend Services
- **Authentication Service**: JWT-based user management
- **Task Engine**: Enhanced automation with model selection
- **AI Model Service**: Model management and access control
- **Export Service**: Multi-format file generation
- **Scheduling Service**: Cron-based task automation
- **Team Collaboration Service**: Team and sharing management
- **Payment Service**: Subscription and billing management

### Database Schema
- Users with plan-based features
- Tasks with full persistence
- Task templates and categories
- AI models with premium flags
- Task schedules with cron patterns
- Teams and member roles
- Task sharing permissions
- Export records
- Payment plans and subscriptions

### API Endpoints
- `/api/auth/*` - Authentication management
- `/api/tasks` - Task CRUD operations
- `/api/models` - AI model management
- `/api/exports` - Export functionality
- `/api/schedules` - Task scheduling
- `/api/teams` - Team collaboration
- `/api/payments` - Subscription management

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- SQLite (included)

### Installation

1. **Extract the project:**
   ```bash
   tar -xzf aura-agent-enhanced.tar.gz
   cd aura-agent
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.local.example .env.local
   # Edit .env.local with your API keys
   ```

4. **Initialize the database:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Start the development server:**
   ```bash
   npm run dev
   ```

6. **Open your browser:**
   Navigate to `http://localhost:3000`

## 🔧 Configuration

### Environment Variables

```env
# OpenRouter API
OPENROUTER_API_KEY=your_openrouter_api_key

# Database
DATABASE_URL="file:./dev.db"

# Authentication
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret_key
JWT_SECRET=your_jwt_secret

# Payment Processing (Optional)
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

### Database Setup

The application uses Prisma with SQLite for development. For production, you can easily switch to PostgreSQL or MySQL by updating the database URL and provider in `prisma/schema.prisma`.

## 📱 Usage

### User Registration & Login
1. Visit the application homepage
2. Click "Get Started" to open the authentication modal
3. Register a new account or login with existing credentials
4. Access all features based on your subscription plan

### Creating Tasks
1. Navigate to the "Task Automation" tab
2. Select a template from the available options
3. Fill in the required parameters
4. Choose an AI model (based on your plan)
5. Execute the task and view results

### Managing Subscriptions
1. Go to the "Dashboard" tab
2. Click on "Subscription" section
3. View current plan and usage statistics
4. Upgrade or downgrade plans as needed

### Team Collaboration
1. Create a team in the "Teams" section
2. Invite members by email
3. Share tasks with appropriate permissions
4. Collaborate on AI automation workflows

### Scheduling Tasks
1. Create a task first
2. Go to "Schedules" in the dashboard
3. Set up cron patterns for automatic execution
4. Monitor scheduled task runs

## 🔒 Security Features

- **Password Security**: Bcrypt hashing with salt rounds
- **JWT Tokens**: Secure authentication with expiration
- **API Protection**: All endpoints require authentication
- **Role-Based Access**: Team permissions and plan restrictions
- **Data Validation**: Input sanitization and validation
- **CORS Configuration**: Proper cross-origin request handling

## 🎯 Performance Optimizations

- **Database Indexing**: Optimized queries with proper indexes
- **Caching**: In-memory caching for frequently accessed data
- **Lazy Loading**: Components loaded on demand
- **API Rate Limiting**: Protection against abuse
- **File Cleanup**: Automatic cleanup of old export files

## 🧪 Testing

The application includes comprehensive testing capabilities:

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# E2E testing
npm run test:e2e
```

## 📦 Deployment

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```bash
docker build -t aura-agent .
docker run -p 3000:3000 aura-agent
```

### Environment-Specific Configurations
- Development: SQLite database
- Staging: PostgreSQL with connection pooling
- Production: PostgreSQL with Redis caching

## 🔄 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Task Management
- `GET /api/tasks` - List user tasks
- `POST /api/tasks` - Create and execute tasks
- `DELETE /api/tasks` - Delete tasks

### Export Functionality
- `POST /api/exports` - Export task results
- `GET /api/exports` - Download exported files

### Team Collaboration
- `GET /api/teams` - List user teams
- `POST /api/teams` - Create teams and manage members

### Payment Management
- `GET /api/payments` - Get subscription info
- `POST /api/payments` - Process payments and upgrades

## 🛠️ Development

### Project Structure
```
aura-agent/
├── src/
│   ├── app/                 # Next.js app router
│   │   ├── api/            # API routes
│   │   └── page.tsx        # Main application
│   ├── components/         # React components
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility libraries
│   └── types/              # TypeScript definitions
├── prisma/                 # Database schema
├── public/                 # Static assets
└── exports/                # Export file storage
```

### Key Technologies
- **Frontend**: Next.js 15, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: SQLite (dev), PostgreSQL (prod)
- **Authentication**: JWT, bcrypt
- **AI Integration**: OpenRouter API
- **Scheduling**: node-cron
- **File Processing**: jsPDF, docx

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Errors**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

2. **Authentication Issues**
   - Check JWT_SECRET in environment variables
   - Verify API key configuration

3. **Task Execution Failures**
   - Verify OpenRouter API key
   - Check model availability for user plan

4. **Export Problems**
   - Ensure exports directory exists
   - Check file permissions

## 📈 Monitoring & Analytics

The application includes built-in monitoring for:
- User activity and engagement
- Task execution success rates
- API usage and performance
- Subscription metrics
- Error tracking and logging

## 🔮 Future Enhancements

Planned features for future releases:
- Real-time collaboration
- Advanced analytics dashboard
- Custom AI model training
- Workflow automation builder
- Mobile application
- Third-party integrations
- Advanced security features

## 📄 License

This project is licensed under the MIT License. See the LICENSE file for details.

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines for more information.

## 📞 Support

For support and questions:
- Documentation: [docs.aura-agent.com]
- Email: support@aura-agent.com
- Discord: [Aura AI Community]

---

**Built with ❤️ by the Aura AI Team**

*Empowering productivity through intelligent automation*

