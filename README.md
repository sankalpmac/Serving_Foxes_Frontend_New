# Serving Foxes Frontend

React + TypeScript + Vite + Tailwind. Same look as the old app, simple structure.

## Run

```bash
npm install
cp .env.example .env    # VITE_API_URL=http://localhost:3000/api/v1
npm run dev             # http://localhost:5173
```

The backend must be running too.

## Folders

```
src/
├── main.tsx                 starts the app (router, login state, toasts)
├── App.tsx
├── routes/index.tsx         every page's URL + ProtectedRoute (login, approval, role)
├── api/                     calls to the backend, one file per module
│   ├── axiosInstance.ts     base URL + login token on every request
│   └── authApi.ts
├── context/AuthContext.tsx  who is signed in: useAuth()
├── types/index.ts           data types (User, LoginData, ApiResponse ...)
├── utils/                   errorHandler.ts, roles.ts, cn.ts
├── styles/styles.css        the old app's colours, fonts and classes
├── assets/                  logo images
├── pages/                   PAGES: keep the state, call the API, pass data down
│   ├── Auth/Login.tsx, Pending.tsx
│   ├── Dashboard/Dashboard.tsx
│   └── ComingSoon/ComingSoon.tsx
└── components/              COMPONENTS: only show what they get through props
    ├── common/              Button, Input, Label, FormField, Tabs, Loader, BrandIcons
    ├── Layout/              AppLayout, Sidebar, Header, navItems
    ├── Auth/                LoginForm, RequestAccessForm, PendingApproval
    └── Dashboard/           WelcomeCard
```

## The rule

- A **page** (`pages/Lead/LeadList.tsx`) has the `useState`, calls `api/leadApi.ts`, shows toasts, and passes data and functions to components.
- A **component** (`components/Lead/LeadTable.tsx`) has a `Props` interface and only renders what it receives.
- Shared building blocks (buttons, inputs) live in `components/common` and are used everywhere, so the look stays the same.
