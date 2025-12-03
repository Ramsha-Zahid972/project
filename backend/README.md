# EduCompete Backend API

Complete backend implementation for the EduCompete video competition management platform.

## 🚀 Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Joi** - Validation
- **Nodemailer** - Email service

## 📁 Project Structure

```
backend/
├── config/
│   └── db.js                 # Database connection
├── controllers/
│   ├── adminController.js    # Admin operations
│   ├── authController.js      # Authentication
│   ├── chatController.js     # Chat functionality
│   ├── evaluationController.js # Evaluations
│   ├── evaluatorController.js # Evaluator management
│   ├── leaderboardController.js # Leaderboard
│   └── teamController.js     # Team operations
├── middleware/
│   └── authMiddleware.js     # JWT authentication & role-based access
├── models/
│   ├── Chat.js               # Chat model
│   ├── Evaluation.js         # Evaluation model
│   ├── Team.js               # Team model
│   └── User.js               # User model (unified)
├── routes/
│   ├── adminRoutes.js        # Admin routes
│   ├── authRoutes.js         # Auth routes
│   ├── chatRoutes.js         # Chat routes
│   ├── evaluationRoutes.js   # Evaluation routes
│   ├── evaluatorRoutes.js    # Evaluator routes
│   ├── leaderboardRoutes.js  # Leaderboard routes
│   └── teamRoutes.js         # Team routes
├── utils/
│   ├── emailService.js       # Email utilities
│   └── validators.js         # Joi validation schemas
├── server.js                 # Main server file
└── package.json
```

## 🔧 Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Connection
MONGO_URI=mongodb://localhost:27017/educompete

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

# Admin Secret Key (for admin registration)
ADMIN_SECRET=your_admin_secret_key_change_this

# Frontend URL (for email links)
FRONTEND_URL=http://localhost:5173

# Email Configuration (Nodemailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

## 📦 Installation

```bash
cd backend
npm install
```

## 🏃 Running the Server

```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

## 📡 API Endpoints

### Authentication Routes (`/api/auth`)

- `POST /register` - Register new user (TEAM_LEAD, TEAM_MEMBER, EVALUATOR, ADMIN)
- `POST /login` - Login user
- `POST /forgot-password` - Request password reset
- `POST /reset-password` - Reset password with token

### Team Routes (`/api/teams`)

- `POST /` - Create team (Team Lead only)
- `GET /` - Get all teams (Admin sees all, users see their own)
- `GET /:id` - Get team by ID
- `PUT /:id` - Update team (Team Lead only)
- `PUT /:id/submit` - Submit team (Team Lead only)
- `POST /:id/invite` - Invite team member (Team Lead only)

### Evaluator Routes (`/api/evaluators`)

- `GET /` - Get all evaluators (Admin only)
- `PUT /:id/approve` - Approve evaluator (Admin only)
- `GET /assigned-teams` - Get assigned teams (Evaluator only)

### Evaluation Routes (`/api/evaluations`)

- `POST /:teamId` - Submit evaluation (Evaluator only)
- `GET /team/:teamId` - Get evaluations for a team
- `GET /evaluator/:id` - Get evaluations by evaluator

### Chat Routes (`/api/chats`)

- `POST /` - Send message (Team ↔ Admin)
- `GET /team/:teamId` - Get chats for a team
- `GET /admin` - Get all chats for admin

### Leaderboard Routes (`/api/leaderboard`)

- `GET /` - Get leaderboard (public)

### Admin Routes (`/api/admin`)

- `POST /assign-evaluators` - Auto-assign 3 evaluators to each team
- `POST /publish-results` - Publish results and calculate rankings
- `GET /dashboard` - Get admin dashboard stats

## 🔐 Authentication

All routes except `/api/auth/*` and `/api/leaderboard` require JWT authentication.

Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## 👥 User Roles

- **TEAM_LEAD** - Can create teams, invite members, submit videos
- **TEAM_MEMBER** - Can view team info, participate in team activities
- **EVALUATOR** - Can evaluate assigned teams (requires admin approval)
- **ADMIN** - Full access to manage platform

## 🎯 Key Features

1. **Unified User Model** - Single User model with role-based access
2. **Team Management** - Create teams, invite members (max 5 total)
3. **Video Submission** - Teams submit videos with topic, outcomes, description
4. **Auto-Assign Evaluators** - Admin assigns exactly 3 evaluators per team
5. **Evaluation System** - Evaluators score teams (0-100) with comments
6. **Average Score Calculation** - Automatic calculation from 3 evaluations
7. **Leaderboard** - Ranked by average score
8. **Chat Support** - Team ↔ Admin messaging
9. **Email Notifications** - Password reset, evaluator approval, invitations

## 📝 Notes

- Evaluators must be approved by admin before they can evaluate
- Teams can have max 5 members total (1 lead + 4 members)
- Each team gets exactly 3 evaluators assigned
- Average score is calculated from all evaluations
- Leaderboard is sorted by average score (descending)

## 🐛 Error Handling

All errors follow a consistent format:
```json
{
  "message": "Error message",
  "error": "Detailed error (development only)"
}
```

## 📄 License

ISC

