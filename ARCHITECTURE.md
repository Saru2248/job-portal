# 📊 Integration Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js 14)                    │
│                     http://localhost:3000                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Auth Pages │  │   Dashboard  │  │  Feature     │          │
│  │              │  │              │  │  Pages       │          │
│  │ • Login      │  │ • Kanban     │  │ • Apps       │          │
│  │ • Register   │  │ • Layout     │  │ • Tasks      │          │
│  │              │  │ • Navigation │  │ • Contacts   │          │
│  └──────────────┘  └──────────────┘  │ • Documents  │          │
│                                       │ • Import     │          │
│  ┌──────────────┐  ┌──────────────┐  │ • Analytics  │          │
│  │ State Mgmt   │  │  API Client  │  └──────────────┘          │
│  │              │  │              │                              │
│  │ • Zustand    │  │ • Axios      │                              │
│  │ • Auth Store │  │ • Interceptors│                             │
│  └──────────────┘  └──────────────┘                              │
│                                                                   │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ HTTP/REST API
                            │ JWT Authentication
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                      BACKEND (NestJS)                            │
│                   http://localhost:4000                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    API Controllers                        │   │
│  ├──────────────────────────────────────────────────────────┤   │
│  │ Auth │ Apps │ Tasks │ Contacts │ Docs │ Notes │ Reports │   │
│  └──────────────────────────────────────────────────────────┘   │
│                            │                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                      Services Layer                       │   │
│  ├──────────────────────────────────────────────────────────┤   │
│  │ Business Logic │ Validation │ Data Processing            │   │
│  └──────────────────────────────────────────────────────────┘   │
│                            │                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    Prisma ORM                             │   │
│  ├──────────────────────────────────────────────────────────┤   │
│  │ Type-safe DB Queries │ Migrations │ Schema Management    │   │
│  └──────────────────────────────────────────────────────────┘   │
│                            │                                      │
└────────────────────────────┼─────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  PostgreSQL  │    │    MinIO     │    │    Redis     │
│   Database   │    │   Storage    │    │    Queue     │
├──────────────┤    ├──────────────┤    ├──────────────┤
│ • Users      │    │ • Documents  │    │ • BullMQ     │
│ • Apps       │    │ • Resumes    │    │ • Reminders  │
│ • Tasks      │    │ • Files      │    │ • Jobs       │
│ • Contacts   │    │              │    │              │
│ • Documents  │    │              │    │              │
│ • Notes      │    │              │    │              │
└──────────────┘    └──────────────┘    └──────────────┘
```

## Data Flow Diagrams

### 1. Authentication Flow
```
User → Register/Login Page → API Client (Axios)
                                    ↓
                            POST /auth/login
                                    ↓
                            Auth Controller
                                    ↓
                            Auth Service (bcrypt)
                                    ↓
                            Prisma → PostgreSQL
                                    ↓
                            JWT Token Generated
                                    ↓
                            Response with Token
                                    ↓
                            Stored in localStorage
                                    ↓
                            Zustand Auth Store Updated
                                    ↓
                            Redirect to Dashboard
```

### 2. Application CRUD Flow
```
User Action → Applications Page → API Call
                                      ↓
                              Applications Controller
                                      ↓
                              Applications Service
                                      ↓
                              Prisma ORM
                                      ↓
                              PostgreSQL Database
                                      ↓
                              Response Data
                                      ↓
                              Update UI State
                                      ↓
                              Toast Notification
```

### 3. Document Upload Flow
```
User Selects File → Documents Page → FormData Created
                                          ↓
                                  POST /documents/upload
                                          ↓
                                  Documents Controller
                                          ↓
                                  File Validation
                                          ↓
                                  MinIO Service
                                          ↓
                                  Upload to MinIO
                                          ↓
                                  Save Metadata to DB
                                          ↓
                                  Return Document Info
                                          ↓
                                  Update UI
```

### 4. Analytics Data Flow
```
Analytics Page Load → Parallel API Calls
                           ↓
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
  /reports/funnel  /reports/velocity  /reports/summary
        │                 │                 │
        ▼                 ▼                 ▼
   Reports Service → Aggregate Data from DB
        │                 │                 │
        └─────────────────┼─────────────────┘
                          ▼
                    Response Data
                          ▼
                    Recharts Rendering
                          ▼
                    Charts Displayed
```

## API Endpoint Map

### Authentication Module
```
POST   /auth/register      → Create new user account
POST   /auth/login         → Authenticate and get JWT token
GET    /auth/profile       → Get current user profile
```

### Applications Module
```
GET    /applications                → List all applications
GET    /applications?stage=APPLIED  → Filter by stage
POST   /applications                → Create new application
GET    /applications/:id            → Get application details
PATCH  /applications/:id            → Update application
PATCH  /applications/:id/stage      → Update stage only
DELETE /applications/:id            → Delete application
```

### Tasks Module
```
GET    /tasks                       → List all tasks
GET    /tasks?applicationId=:id    → Filter by application
GET    /tasks?status=PENDING        → Filter by status
POST   /tasks                       → Create new task
GET    /tasks/:id                   → Get task details
PATCH  /tasks/:id                   → Update task
PATCH  /tasks/:id/status            → Update status only
DELETE /tasks/:id                   → Delete task
```

### Contacts Module
```
GET    /contacts                    → List all contacts
GET    /contacts?applicationId=:id → Filter by application
POST   /contacts                    → Create new contact
GET    /contacts/:id                → Get contact details
PATCH  /contacts/:id                → Update contact
DELETE /contacts/:id                → Delete contact
```

### Documents Module
```
POST   /documents/upload?applicationId=:id&type=RESUME → Upload document
GET    /documents                   → List all documents
GET    /documents?applicationId=:id → Filter by application
GET    /documents/:id               → Get document details
GET    /documents/:id/url           → Get signed download URL
DELETE /documents/:id               → Delete document
```

### Notes Module
```
GET    /notes                       → List all notes
GET    /notes?applicationId=:id    → Filter by application
POST   /notes                       → Create new note
GET    /notes/:id                   → Get note details
PATCH  /notes/:id                   → Update note
DELETE /notes/:id                   → Delete note
```

### Reports Module
```
GET    /reports/funnel              → Application funnel data
GET    /reports/velocity            → Weekly velocity data
GET    /reports/summary             → Dashboard summary metrics
```

### Import Module
```
POST   /import/csv                  → Import applications from CSV
```

## Frontend Route Map

```
/                                    → Landing page
/auth/login                          → Login page
/auth/register                       → Registration page

/dashboard                           → Kanban board (main dashboard)
/dashboard/applications              → Applications list view
/dashboard/applications/new          → Create new application
/dashboard/applications/:id          → Application detail page
/dashboard/applications/:id/edit     → Edit application (future)

/dashboard/tasks                     → Tasks management
/dashboard/contacts                  → Contacts management
/dashboard/documents                 → Documents management
/dashboard/import                    → CSV import page
/dashboard/analytics                 → Analytics dashboard
```

## Component Hierarchy

```
App
├── Layout (Root)
│   ├── Toaster (react-hot-toast)
│   └── Children
│
├── Auth Pages
│   ├── LoginPage
│   │   └── LoginForm
│   └── RegisterPage
│       └── RegisterForm
│
└── Dashboard
    ├── DashboardLayout
    │   ├── Navigation
    │   │   ├── Desktop Nav
    │   │   └── Mobile Nav
    │   └── Main Content
    │
    ├── Kanban Page
    │   └── Stage Columns
    │       └── Application Cards
    │
    ├── Applications Page
    │   ├── Search Bar
    │   ├── Filters
    │   └── Applications Table
    │
    ├── Application Detail Page
    │   ├── Header
    │   ├── Tabs Navigation
    │   ├── Details Tab
    │   ├── Notes Tab
    │   │   ├── Note Form
    │   │   └── Notes List
    │   ├── Tasks Tab
    │   │   ├── Task Form
    │   │   └── Tasks List
    │   └── Documents Tab
    │       ├── Upload Form
    │       └── Documents List
    │
    ├── New Application Page
    │   └── Application Form
    │
    ├── Tasks Page
    │   ├── Filter Tabs
    │   ├── Task Form
    │   └── Tasks List
    │
    ├── Contacts Page
    │   ├── Contact Form
    │   └── Contacts Grid
    │
    ├── Documents Page
    │   ├── Upload Section
    │   ├── Filters
    │   └── Documents Grid
    │
    ├── Import Page
    │   ├── Instructions
    │   ├── Format Guide
    │   ├── Upload Section
    │   └── Results Display
    │
    └── Analytics Page
        ├── Summary Cards
        ├── Funnel Chart
        ├── Velocity Chart
        └── Breakdown Table
```

## Database Schema

```
User
├── id (UUID)
├── email (unique)
├── password (hashed)
├── name
├── createdAt
└── updatedAt

Application
├── id (UUID)
├── userId (FK → User)
├── companyName
├── position
├── location
├── jobUrl
├── salary
├── stage (enum)
├── appliedDate
├── jobDescription
├── createdAt
└── updatedAt

Task
├── id (UUID)
├── userId (FK → User)
├── applicationId (FK → Application, optional)
├── title
├── description
├── status (enum)
├── dueDate
├── createdAt
└── updatedAt

Contact
├── id (UUID)
├── userId (FK → User)
├── applicationId (FK → Application, optional)
├── name
├── email
├── phone
├── role
├── notes
├── createdAt
└── updatedAt

Document
├── id (UUID)
├── userId (FK → User)
├── applicationId (FK → Application)
├── type (enum)
├── fileName
├── fileUrl (MinIO path)
├── fileSize
├── mimeType
├── createdAt
└── updatedAt

Note
├── id (UUID)
├── userId (FK → User)
├── applicationId (FK → Application)
├── content
├── createdAt
└── updatedAt
```

## Integration Points Summary

| Feature | Frontend | Backend | Database | Storage | Status |
|---------|----------|---------|----------|---------|--------|
| Authentication | ✅ Login/Register | ✅ JWT Auth | ✅ Users table | - | ✅ Complete |
| Applications | ✅ CRUD Pages | ✅ REST API | ✅ Applications table | - | ✅ Complete |
| Tasks | ✅ Management Page | ✅ REST API | ✅ Tasks table | - | ✅ Complete |
| Contacts | ✅ Management Page | ✅ REST API | ✅ Contacts table | - | ✅ Complete |
| Documents | ✅ Upload/Download | ✅ REST API | ✅ Documents table | ✅ MinIO | ✅ Complete |
| Notes | ✅ Integrated in App Detail | ✅ REST API | ✅ Notes table | - | ✅ Complete |
| Import | ✅ CSV Upload Page | ✅ CSV Parser | ✅ Bulk Insert | - | ✅ Complete |
| Analytics | ✅ Charts & Metrics | ✅ Aggregation API | ✅ Queries | - | ✅ Complete |

---

**All integrations are complete and functional! 🎉**
