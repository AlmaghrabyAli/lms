<p>
  <img src="docs/darsly-logo-full.png" alt="Darsly" width="240" />
</p>

# Darsly

Web frontend for the **Darsly** Learning Management System, built with React, Vite, Tailwind CSS, TanStack Query, React Router, and Axios to connect directly to the Darsly ASP.NET Core REST API.

## Roles & Capabilities

- **Student** — Browse published courses, enroll, watch/read/open lessons in the course player, mark lessons complete, take quizzes with attempt tracking and detailed review, submit written or link-based assignments, and view all grades and instructor feedback.
- **Instructor** — Create and manage draft and published courses, organize modules and lessons with reordering, build quizzes with single-choice, multiple-choice, and true/false questions, publish and grade assignments, and monitor enrolled student progress.
- **Admin** — Monitor platform statistics and top courses, search/filter users, change user roles or account activation status, and review/unpublish courses across the platform.

## Tech Stack

- **Framework:** React 19, Vite 8
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`)
- **Routing:** React Router 7
- **Data Fetching & Caching:** TanStack Query 5, Axios
- **Forms & Content:** React Hook Form 7, React Markdown, Lucide icons
- **Quality & Testing:** ESLint, Prettier, Vitest, React Testing Library

## Folder Structure

```text
├── docs/                   # Brand documentation assets
├── public/                 # Static icons and Darsly mark
├── src/
│   ├── api/                # Axios client, ProblemDetails error normalization, JSDoc types & endpoints
│   ├── components/
│   │   ├── admin/          # Admin modals
│   │   ├── assignment/     # Student assignment details, submission form & view
│   │   ├── course/         # Catalog cards, course outline, badges
│   │   ├── instructor/     # Course/module/lesson/quiz/question/assignment forms & grading drawer
│   │   ├── layout/         # App shell, Navbar, Footer, PlayerLayout, AuthLayout
│   │   ├── learning/       # Course player view, sidebar, actions & enrollment card
│   │   ├── quiz/           # Quiz intro, quiz runner, score summary & review
│   │   └── ui/             # Reusable accessible UI primitives
│   ├── constants/          # Roles, navigation links, storage keys, page sizes & validation limits
│   ├── context/            # AuthProvider & context definition
│   ├── hooks/              # Custom hooks (useAuth, useToast, useDocumentTitle, useMediaQuery)
│   ├── pages/              # Public, Student, Instructor & Admin screens
│   ├── routes/             # Router configuration, route guards, centralized paths & error boundary
│   └── utils/              # Pure date, format, validation, progress, query-key & storage helpers
├── .env.example
├── eslint.config.js
├── vite.config.js
└── vitest.setup.js
```

## Setup & Running Locally

### Prerequisites

- Node.js 20+ and npm
- Running Darsly ASP.NET Core backend (default `http://localhost:5224`, configured with CORS allowing `http://localhost:5173`)

### Steps

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create your local environment file:
   ```bash
   cp .env.example .env
   ```
   Ensure `VITE_API_URL` points to your backend origin (default: `http://localhost:5224`).
3. Start the Vite development server on `http://localhost:5173`:
   ```bash
   npm run dev
   ```

## Available Scripts

| Command                | Description                                                     |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Start Vite dev server on `http://localhost:5173`                |
| `npm run build`        | Build production bundle into `dist/`                            |
| `npm run preview`      | Preview the production build locally                            |
| `npm run lint`         | Run ESLint across the project                                   |
| `npm run lint:fix`     | Run ESLint with auto-fix                                        |
| `npm run format`       | Format files with Prettier                                      |
| `npm run format:check` | Check formatting with Prettier                                  |
| `npm test`             | Run Vitest in watch mode                                        |
| `npm run test:run`     | Run all Vitest unit, contract, component, and screen tests once |

## Running Tests

```bash
npm run test:run
```

## Screenshots

- Catalog & Course Details (`/` and `/courses/:slug`)
- Student Learning Dashboard & Course Player (`/my-learning`, `/learn/:courseId`)
- Instructor Course Workspace, Quiz Builder & Assignment Grading (`/instructor/courses`)
- Admin Overview, Users & Courses Moderation (`/admin`)
