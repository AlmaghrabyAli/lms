<div align="center">
  <img src="frontend/public/darsly-mark.png" width="72" height="72" alt="Darsly logo" />
  <h1>Darsly</h1>
  <p><strong>Full-stack Learning Management System with ASP.NET Core Web API on .NET 10, SQL Server and a React 19 SPA</strong></p>
  <p>
    <a href="https://dotnet.microsoft.com/"><img src="https://img.shields.io/badge/.NET-10.0-512BD4?style=flat&logo=dotnet&logoColor=white" alt=".NET 10" /></a>
    <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=white" alt="React 19" /></a>
    <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" /></a>
    <a href="https://www.microsoft.com/sql-server"><img src="https://img.shields.io/badge/SQL_Server-2022-CC292B?style=flat&logo=microsoftsqlserver&logoColor=white" alt="SQL Server" /></a>
    <img src="https://img.shields.io/badge/xUnit-92_passed-brightgreen?style=flat&logo=xunit&logoColor=white" alt="xUnit 92 passed" />
    <img src="https://img.shields.io/badge/Vitest-90_passed-6E9F18?style=flat&logo=vitest&logoColor=white" alt="Vitest 90 passed" />
    <a href="https://lms-almaghrabyali.vercel.app"><img src="https://img.shields.io/badge/Vercel-Live_App-000000?style=flat&logo=vercel&logoColor=white" alt="Vercel Live App" /></a>
    <a href="https://lms-platform.tryasp.net/api/health"><img src="https://img.shields.io/badge/API-Healthy-brightgreen?style=flat" alt="API Healthy" /></a>
  </p>
  <p>
    <a href="https://lms-almaghrabyali.vercel.app">Live Web App</a> |
    <a href="https://lms-platform.tryasp.net">Live API</a> |
    <a href="https://lms-platform.tryasp.net/api/health">API Health</a> |
    <a href="backend/README.md">Backend Docs</a> |
    <a href="frontend/README.md">Frontend Docs</a>
  </p>
</div>

---

## 1. Overview
Darsly is a modern, full-stack Learning Management System designed for learners and instructors seeking a streamlined educational workflow. It provides structured course authoring, instant enrollment, and real-time lesson-level progress calculation. Students complete server-graded quizzes with instant evaluations and submit text or link assignments, while instructors review submissions and provide qualitative feedback. With strict role-based access for Students, Instructors, and Administrators, the platform delivers an intuitive learning experience across all devices.

## 2. Live Demo
- **Live Web App**: [https://lms-almaghrabyali.vercel.app](https://lms-almaghrabyali.vercel.app)
- **Live API**: [https://lms-platform.tryasp.net](https://lms-platform.tryasp.net) (Health endpoint: [https://lms-platform.tryasp.net/api/health](https://lms-platform.tryasp.net/api/health))
- **Demo Accounts** (password: `Darsly@Demo2026`, public sandbox data that may be reset):
  - **Student**: `demo@example.com` (additional students: `sara.ahmed@example.com`, `omar.hassan@example.com`)
  - **Instructor**: `demo-instructor@example.com` (additional instructors: `mariam.fathy@example.com`, `ahmed.nabil@example.com`)
- The administrator account is seeded, credentials not public.
- **Try it**: Enroll in a course, complete a lesson, take a quiz, then sign in as the instructor to review submissions and grade work.

## 3. Screenshots
| View | Screenshot | Description |
|---|---|---|
| Catalog | <img src="docs/screenshots/01-catalog.png" width="360" alt="Catalog"> | Public catalog with search, category and level filters |
| Course details | <img src="docs/screenshots/02-course-details.png" width="360" alt="Course details"> | Outline, instructor and enroll call to action |
| Student dashboard | <img src="docs/screenshots/03-student-dashboard.png" width="360" alt="Student dashboard"> | Progress bars and recent quiz results |
| Course player | <img src="docs/screenshots/04-course-player.png" width="360" alt="Course player"> | Sidebar with completion ticks and a video lesson |
| Quiz result | <img src="docs/screenshots/05-quiz-result.png" width="360" alt="Quiz result"> | Server-graded score, answers revealed after submission |
| Graded assignment | <img src="docs/screenshots/06-assignment-graded.png" width="360" alt="Graded assignment"> | Score and instructor feedback |
| Course builder | <img src="docs/screenshots/07-instructor-course-builder.png" width="360" alt="Course builder"> | Modules, lessons and publish control |
| Quiz builder | <img src="docs/screenshots/08-instructor-quiz-builder.png" width="360" alt="Quiz builder"> | Questions and options with correct answers marked |
| Grading | <img src="docs/screenshots/09-instructor-grading.png" width="360" alt="Grading"> | Submissions table and grading drawer |
| Admin users | <img src="docs/screenshots/10-admin-users.png" width="360" alt="Admin users"> | Role changes and account enable/disable |
| Admin overview | <img src="docs/screenshots/13-admin-overview.png" width="360" alt="Admin overview"> | Platform statistics |
| Mobile catalog | <img src="docs/screenshots/11-mobile-catalog.png" width="360" alt="Mobile catalog"> | Single-column responsive layout |
| Mobile player | <img src="docs/screenshots/12-mobile-player.png" width="360" alt="Mobile player"> | Lesson view with sidebar as a drawer |
| Swagger UI | <img src="docs/screenshots/14-swagger.png" width="360" alt="Swagger UI"> | Interactive API docs (local Development only) |

## 4. Roles & Permissions
| Role | Capabilities |
|---|---|
| **Student** | Browse course catalog, enroll in courses, view lessons, track completion progress, take quizzes, submit assignments, and inspect grades. |
| **Instructor** | All Student capabilities plus author courses, manage modules and lessons, build quizzes and assignments, grade submissions with feedback, and monitor student progress. |
| **Admin** | Manage platform users (promote/demote roles, activate/deactivate accounts), unpublish flagged courses, and review global metrics. Cannot alter own role or active status. |

*Self-registration creates a Student by default, or an Instructor via the "Register as instructor" option. Admin accounts cannot be created from registration.*

## 5. Features
- **Course Authoring**: Build structured curricula organized into modules with video (YouTube), markdown text, or external link lessons, plus draft/published controls.
- **Catalog & Enrollment**: Searchable public catalog with level and category filters, course detail overviews, and instant one-click enrollment.
- **Live Progress Tracking**: Server-computed progress percentage based on completed lessons, automatically marking enrollments complete at 100%.
- **Server-Graded Quizzes**: Single-choice, multiple-choice (all-or-nothing), and true/false questions graded on the server; correct answers revealed only after submission; enforced attempt limits and edit-locking once attempts exist.
- **Assignments & Grading**: Text and link submissions with resubmission support until graded, late submission flagging, and instructor grading drawer with scores and feedback.
- **Dashboards & Grades**: Student gradebook and active enrollments dashboard, instructor student progress matrix, and admin platform analytics.
- **Responsive UI**: Accessible mobile-first design with collapsible drawers for the course player sidebar and navigation.

## 6. Tech Stack
| Domain | Technologies |
|---|---|
| **Backend** | ASP.NET Core (.NET 10), C# 13, JWT Bearer Authentication, BCrypt.Net |
| **Database** | SQL Server, EF Core 10 (Code-First with 5 migrations) |
| **Frontend** | React 19 (JavaScript), Vite 8, Tailwind CSS v4, react-router-dom 7, Axios |
| **State & Forms** | TanStack React Query 5, React Hook Form 7 |
| **Testing** | xUnit (92 tests), Vitest (90 tests across 18 files), ESLint 9 |
| **Hosting** | MonsterASP.NET (API & SQL Server), Vercel (Frontend SPA) |

## 7. Architecture
```mermaid
flowchart LR
    A[React SPA<br/>Vercel] -->|HTTPS + Bearer JWT| B[ASP.NET Core API<br/>.NET 10]
    B -->|EF Core 10| C[(SQL Server<br/>MonsterASP.NET)]
```
The backend architecture uses a direct `Controllers -> Services -> AppDbContext` pipeline without an unnecessary repository abstraction layer. Data Transfer Objects (DTOs) strictly isolate public contracts from internal persistence models, with all API errors formatted as RFC 7807 `ProblemDetails`. Authorization operates in two stages: high-level ASP.NET Core role policies complemented by service-level resource ownership and enrollment validation.

## 8. Project Structure
```text
├── backend/
│   ├── src/Lms.Api/         # Web API: Controllers, Services, Entities, Data, Middleware, Dtos
│   └── tests/Lms.Tests/     # xUnit test suite (92 tests covering API, auth, business rules)
├── frontend/
│   ├── public/              # Static assets, branding mark, and course thumbnails
│   └── src/                 # React SPA: api, components, context, hooks, pages, routes, utils
├── docs/screenshots/        # UI documentation screenshots and automated verification proofs
└── scripts/seed-demo.mjs    # Standalone demo data seeder and 240-check E2E API test suite
```

## 9. Database Design
```mermaid
erDiagram
    Users ||--o{ Courses : teaches
    Users ||--o{ Enrollments : has
    Users ||--o{ LessonProgresses : records
    Users ||--o{ QuizAttempts : attempts
    Users ||--o{ Submissions : submits
    Courses ||--o{ Modules : contains
    Courses ||--o{ Enrollments : receives
    Courses ||--o{ Quizzes : includes
    Courses ||--o{ Assignments : includes
    Modules ||--o{ Lessons : contains
    Lessons ||--o{ LessonProgresses : tracks
    Quizzes ||--o{ Questions : contains
    Quizzes ||--o{ QuizAttempts : receives
    Questions ||--o{ AnswerOptions : has
    QuizAttempts ||--o{ AttemptAnswers : contains
    Assignments ||--o{ Submissions : receives

    Users { int Id PK string Email UK string FullName string Role bool IsActive }
    Courses { int Id PK string Slug UK string Title int InstructorId FK bool IsPublished }
    Modules { int Id PK int CourseId FK string Title int OrderIndex }
    Lessons { int Id PK int ModuleId FK string Title string Type int OrderIndex }
    Enrollments { int Id PK int UserId FK int CourseId FK int ProgressPercentage }
    LessonProgresses { int Id PK int UserId FK int LessonId FK datetime CompletedAt }
    Quizzes { int Id PK int CourseId FK string Title int PassingScore }
    Questions { int Id PK int QuizId FK string Text string Type }
    AnswerOptions { int Id PK int QuestionId FK string Text bool IsCorrect }
    QuizAttempts { int Id PK int QuizId FK int UserId FK int Score bool Passed }
    AttemptAnswers { int Id PK int AttemptId FK int QuestionId FK int SelectedOptionId FK }
    Assignments { int Id PK int CourseId FK string Title int MaxPoints datetime DueDate }
    Submissions { int Id PK int AssignmentId FK int StudentId FK int Score datetime GradedAt }
```
- **Restrict on Progress-Bearing Data**: Foreign keys referencing users, enrollments, progress, quiz attempts, and submissions use `DeleteBehavior.Restrict` so student records are never erased silently.
- **Cascade on Course Structure**: Hierarchy deletions cascade cleanly down course content (Course &rarr; Modules &rarr; Lessons, Quiz &rarr; Questions &rarr; Options, Attempt &rarr; Answers).
- **Filtered Unique Index**: A unique index on `[UserId, QuizId]` with filter `[SubmittedAt] IS NULL` ensures at most one open quiz attempt per student and quiz.

## 10. Security & Data Integrity
- **JWT & Password Security**: Stateless JWTs with 60-minute expiry and HMAC-SHA256 signatures; passwords hashed with BCrypt.
- **Two-Layer Authorization**: Role policies prevent cross-role actions, while resource checks verify ownership or enrollment (returning 404 for unowned entities or 403 for unauthorized actions).
- **Per-Request User Verification**: An `OnTokenValidated` hook validates user existence and active status on every request, immediately revoking tokens if deactivated or demoted.
- **Server-Side Quiz Integrity**: Correct options never leave the server before submission; submitted attempts are immutable and quizzes with attempts are locked from editing.
- **Input Validation**: Strict server-side validation using DTO annotations, slug helpers, and YouTube URL parsing; database unique indexes prevent duplicate emails and slugs.
- **Secret Hygiene**: Zero plain secrets or keys committed in source control; production configuration read solely from environment variables.

## 11. API Overview
| Group | Role | Representative Endpoints |
|---|---|---|
| **Auth** | Public / Authenticated | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| **Catalog** | Public | `GET /api/courses`, `GET /api/courses/{slug}` |
| **Student Learning** | Student | `POST /api/courses/{id}/enroll`, `GET /api/me/courses`, `POST /api/lessons/{id}/complete` |
| **Quizzes** | Student | `POST /api/quizzes/{id}/attempts`, `POST /api/quiz-attempts/{id}/submit` |
| **Assignments** | Student | `POST /api/assignments/{id}/submissions`, `GET /api/me/grades` |
| **Instructor** | Instructor | `POST /api/instructor/courses`, `POST /api/instructor/quizzes`, `POST /api/instructor/submissions/{id}/grade` |
| **Admin** | Admin | `GET /api/admin/stats`, `GET /api/admin/users`, `PUT /api/admin/users/{id}/role`, `POST /api/admin/courses/{id}/unpublish` |

*See [backend/README.md](backend/README.md) for full endpoint specifications, DTO schemas, and response codes.*

## 12. Running Locally

### Backend
```powershell
cd backend/src/Lms.Api
dotnet user-secrets set "Jwt:Key" "<at-least-32-characters-secret-key>"
dotnet user-secrets set "Seed:AdminEmail" "<admin-email-placeholder>"
dotnet user-secrets set "Cors:AllowedOrigins:0" "http://localhost:5173"
# See backend/README.md for the admin seed credential key
dotnet ef database update
dotnet run --launch-profile http
```
API runs at `http://localhost:5224` (Swagger UI at `http://localhost:5224/swagger`).

### Frontend
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Client runs at `http://localhost:5173`. Optional demo data seeding (Node 18+):
```powershell
$env:API_URL="http://localhost:5224"; $env:THUMB_BASE="http://localhost:5173/thumbnails"; node scripts/seed-demo.mjs
```

## 13. Configuration Reference
| Setting Key | Environment Variable | Secret? | Purpose |
|---|---|---|---|
| `ConnectionStrings:DefaultConnection` | `ConnectionStrings__DefaultConnection` | Yes | SQL Server connection string |
| `Jwt:Key` | `Jwt` + `__` + `Key` | Yes | Signing key for JWT bearer tokens (minimum 32 characters) |
| `Seed:AdminEmail` | `Seed__AdminEmail` | Yes | Seed administrator account email |
| `Seed` password key | See `backend/README.md` | Yes | Seed administrator account password |
| `Cors:AllowedOrigins:0` | `Cors__AllowedOrigins__0` | No | Frontend URL permitted for CORS requests |
| `ASPNETCORE_ENVIRONMENT` | `ASPNETCORE_ENVIRONMENT` | No | ASP.NET Core environment mode (`Development` / `Production`) |
| `VITE_API_URL` | `VITE_API_URL` | No | Base API URL baked into frontend client during build |

## 14. Testing & Quality
- **Backend Tests**: Run `dotnet test backend/tests/Lms.Tests/Lms.Tests.csproj` (92 unit and integration tests covering auth, enrollment, learning, quizzes, assignments, and admin).
- **Frontend Tests**: Run `npm run test:run` in `frontend/` (90 tests across 18 test files using Vitest and React Testing Library).
- **Code Standards**: Validated with ESLint 9 (`npm run lint`) and Prettier (`npm run format:check`).
- **End-to-End API Verification**: `scripts/seed-demo.mjs` executes 240 assertions against the live API on a fresh database (permissions matrix, scoring, progress, grading rules, and admin rules; 227 assertions run when omitting admin credentials).

## 15. Deployment
- **Frontend (Vercel)**: Configured with Root Directory `frontend`, Vite framework preset, `dist` output, SPA rewrite rules in `vercel.json`, and `VITE_API_URL` supplied at build time.
- **API & Database (MonsterASP.NET)**: Hosted on MonsterASP.NET free tier with .NET 10 and SQL Server, deployed via Web Deploy with Let's Encrypt HTTPS certificates. Production configurations are set via environment variables, database schema managed via `dotnet ef database update`, and Swagger UI disabled in Production. Demo data populated via `scripts/seed-demo.mjs`.

### Common Pitfalls
| Issue | Root Cause | Solution |
|---|---|---|
| HTTP 500.30 startup error | Missing or short JWT signing key | Define the `Jwt:Key` environment variable (using `__` separator) with at least 32 characters. |
| CORS preflight blocked | Mismatched allowed origin | Verify `Cors__AllowedOrigins__0` matches frontend domain exactly without trailing slashes. |
| API call failure on Vercel | Build-time env misconfiguration | Ensure `VITE_API_URL` uses `https://` protocol and rebuild the Vercel deployment. |

## 16. Roadmap
- Course completion certificates with unique verification IDs and downloadable PDF format
- Student course reviews, ratings, and feedback display
- External object storage integration for direct video and assignment file uploads
- Automated email notifications for course announcements, submission grades, and due dates
- Drag-and-drop module and lesson reordering in the instructor course builder
- Administrator-managed category hierarchy and taxonomy controls
- Timed quiz attempts with automatic submission upon timer expiration
- Theme switching with client-side dark mode support

## 17. Author
**Almaghraby Ali** - [https://github.com/AlmaghrabyAli](https://github.com/AlmaghrabyAli)
