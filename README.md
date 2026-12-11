# ApplyMatrix - Job Portal Application

A modern full-stack job portal application built with React, Node.js, Express, and MongoDB. This platform allows job seekers to find and apply for jobs, while enabling companies to post job listings and manage applications.

## 🚀 Features

### For Job Seekers

- **User Authentication**: Secure login/signup with Clerk
- **Browse Jobs**: Search and filter through available job listings
- **Apply for Jobs**: One-click job applications with resume upload
- **Application Tracking**: View all applied jobs and their status
- **Profile Management**: Update personal information and resume

### For Companies/Recruiters

- **Company Registration**: Create company profiles with logo upload
- **Job Management**: Post and manage job listings
- **Application Review**: View applicants, open resumes, and accept or reject applications
- **Visibility Control**: Toggle job visibility on/off
- **Dashboard**: Comprehensive overview of posted jobs and applications

## 🛠️ Tech Stack

### Frontend

- **React** - UI library
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Clerk** - Authentication
- **React Toastify** - Notifications
- **Moment.js** - Date formatting
- **Quill** - Rich text job descriptions
- **DOMPurify** - Sanitizing job description HTML

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Cloudinary** - File storage
- **JWT** - Token authentication
- **bcrypt** - Password hashing
- **Multer** - File upload middleware

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MongoDB Atlas** account
- **Cloudinary** account
- **Clerk** account

## 🚀 Quick Start

### Option 1: Live Demo (Recommended)

**Frontend (Client):** [https://applymatrix-frontend.onrender.com/](https://applymatrix-frontend.onrender.com/)

**Backend (API):** [https://applymatrix-backend.onrender.com/](https://applymatrix-backend.onrender.com/)

### Option 2: Local Development

#### 1. Clone the Repository

```bash
git clone https://github.com/VivekChoudhary15/ApplyMatrix.git
cd ApplyMatrix
```

#### 2. Backend Setup

```bash
cd server
npm install
cp .env.example .env   # then fill in your own values
```

#### 3. Frontend Setup

```bash
cd ../client
npm install
cp .env.example .env   # then fill in your own values
```

#### 4. Start the Application

**Terminal 1 (Backend):**

```bash
cd server
npm run dev
```

**Terminal 2 (Frontend):**

```bash
cd client
npm run dev
```

The application will be available at:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

#### 5. Clerk Webhook (optional for local development)

User records are created through a Clerk webhook (`POST /webhooks`, events `user.created`, `user.updated`, `user.deleted`).
If the webhook cannot reach your machine, the backend creates the user automatically the first time they sign in.

## 📁 Project Structure

```
ApplyMatrix/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context
│   │   ├── assets/         # Static assets
│   │   ├── utils/          # Formatting helpers
│   │   └── App.jsx         # Main app component
│   ├── public/
│   └── package.json
├── server/                 # Node.js backend
│   ├── controllers/        # Route controllers
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── config/            # Configuration files
│   ├── middleware/        # Custom middleware
│   ├── utils/             # Helpers (JWT generation)
│   └── server.js          # Entry point
└── README.md
```

## 🔧 API Endpoints

All responses have the shape `{ success: boolean, message?: string, ... }`.

### Jobs (public)

- `GET /api/jobs` - Get all visible jobs
- `GET /api/jobs/:id` - Get job by ID

### Job seekers (Clerk session token in `Authorization: Bearer <token>`)

- `GET /api/users/user` - Get the signed-in user
- `POST /api/users/apply` - Apply for a job (`{ jobId }`)
- `GET /api/users/applications` - Get the user's applications
- `POST /api/users/update-resume` - Upload a resume (multipart field `resume`, PDF, max 5 MB)

### Recruiters (company JWT in the `token` header)

- `POST /api/company/register` - Register company (multipart: `name`, `email`, `password`, `image`)
- `POST /api/company/login` - Company login
- `GET /api/company/company` - Get company data
- `POST /api/company/post-job` - Post a new job
- `GET /api/company/list-jobs` - List the company's jobs with applicant counts
- `POST /api/company/change-visibility` - Toggle job visibility (`{ id }`)
- `GET /api/company/applicants` - Get applicants for the company's jobs
- `POST /api/company/change-status` - Accept / reject an application (`{ id, status }`)

### Webhooks

- `POST /webhooks` - Clerk user webhooks (verified with Svix)

## 🌐 Deployment

### Backend Deployment (Render)

1. Create account on [Render](https://render.com)
2. Connect your GitHub repository
3. Select the `server` directory for deployment
4. Set the environment variables listed below in the Render dashboard
5. Deploy as a Web Service with the start command `npm start`

### Frontend Deployment (Render)

1. Connect your GitHub repository
2. Select the `client` directory and deploy it as a Static Site (build command `npm run build`, publish directory `dist`)
3. Set the environment variables listed below
4. Set `VITE_BACKEND_URL` to your deployed backend URL
5. Add a rewrite rule `/*` → `/index.html` so client-side routes work on refresh

## 📝 Environment Variables

### Backend (`server/.env`)

```env
PORT=5000                # Server port
MONGODB_URI=             # MongoDB connection string
JWT_SECRET=              # Secret used to sign recruiter tokens
CLERK_PUBLISHABLE_KEY=   # Clerk publishable key
CLERK_SECRET_KEY=        # Clerk secret key
CLERK_WEBHOOK_SECRET=    # Clerk webhook signing secret
CLOUDINARY_CLOUD_NAME=   # Cloudinary cloud name
CLOUDINARY_API_KEY=      # Cloudinary API key
CLOUDINARY_API_SECRET=   # Cloudinary API secret
SENTRY_DSN=              # Optional: Sentry error reporting
```

### Frontend (`client/.env`)

```env
VITE_BACKEND_URL=            # Backend API URL, e.g. http://localhost:5000
VITE_CLERK_PUBLISHABLE_KEY=  # Clerk publishable key
```

> Never commit `.env` files. They are ignored by `.gitignore`.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🙏 Acknowledgments

- [Clerk](https://clerk.com) for authentication
- [Cloudinary](https://cloudinary.com) for file storage
- [MongoDB Atlas](https://mongodb.com) for database hosting
- [Tailwind CSS](https://tailwindcss.com) for styling

**Made with ❤️ by Vivek**
