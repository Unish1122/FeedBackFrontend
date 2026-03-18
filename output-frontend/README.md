# FeedbackApp — Angular 19 + Tailwind CSS

## ⚡ EXACT SETUP STEPS (copy-paste these)

### Prerequisites
- Node.js 18+ installed
- .NET backend running at http://localhost:5000

---

### Step 1 — Install Angular CLI globally
```bash
npm install -g @angular/cli@19
```

### Step 2 — Create a new Angular project
```bash
ng new feedback-app --style=css --routing=true --ssr=false
```
Answer the prompts: pick CSS, no SSR.

### Step 3 — Go into the project folder
```bash
cd feedback-app
```

### Step 4 — Install Tailwind CSS
```bash
npm install -D tailwindcss@3 postcss autoprefixer @tailwindcss/forms
```

### Step 5 — Replace project files with the downloaded files
- Delete the generated `src/` folder
- Copy the `src/` folder from this ZIP into your project
- Replace `angular.json`, `tsconfig.json`, `tsconfig.app.json`
- Copy `tailwind.config.js`, `postcss.config.js`
- Create an empty `public/` folder if it doesn't exist:
  ```bash
  mkdir public
  ```

### Step 6 — Run!
```bash
ng serve --open
```

App opens at http://localhost:4200

---

## 🔧 Configure API URL
Edit `src/environments/environment.ts`:
```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000'  // ← change this to your backend URL
};
```

---

## 📁 What's in this project

| Path | Description |
|------|-------------|
| `src/app/app.routes.ts` | All routes (lazy-loaded) |
| `src/app/app.config.ts` | Angular providers + HTTP interceptor |
| `src/app/core/services/` | auth, survey, question, response, analytics, export, user, toast |
| `src/app/core/guards/` | authGuard, adminGuard, creatorGuard, guestGuard |
| `src/app/core/interceptors/` | JWT token attachment + error handling |
| `src/app/shared/models/` | TypeScript interfaces matching all backend DTOs |
| `src/app/shared/components/` | spinner, toast, pagination, confirm-modal, status-badge, empty-state |
| `src/app/features/auth/` | Login + Register pages |
| `src/app/features/dashboard/` | Stats overview |
| `src/app/features/layout/` | Sidebar + topbar shell |
| `src/app/features/surveys/` | Survey list with CRUD |
| `src/app/features/survey-builder/` | Create/edit survey + dynamic questions |
| `src/app/features/responses/` | Paginated response viewer |
| `src/app/features/analytics/` | Per-question analytics |
| `src/app/features/users/` | Admin user management |
| `src/app/features/public-survey/` | Public survey fill page (no auth) |

---

## 🔐 Role-based access

| Role | Can do |
|------|--------|
| Admin | Everything + user management |
| Creator | Create/manage surveys, view responses & analytics |
| Respondent | Fill out surveys via public link only |

---

## 🌐 Public survey URL format
`http://localhost:4200/survey/{publicToken}`

Share this with respondents. No login required (if survey allows anonymous).
