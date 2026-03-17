# TaskFlow

TaskFlow is a React-based project management and task tracking application. It provides users with a comprehensive dashboard to manage projects and tasks efficiently, utilizing modern web technologies.

## Features

- **Authentication:** Secure user signup, login, and protected routes using Supabase Authentication.
- **Projects Management:** View, create, and manage projects. Navigate to detailed project views.
- **Task Tracking:** Track tasks related to specific projects or globally.
- **Dashboard:** An overview of your assigned projects, tasks, and recent activity.
- **User Profiles:** Manage and view user profile information.
- **Responsive Layout:** A clean and responsive UI powered by Tailwind CSS and Lucide React icons.

## Screenshots

### Dashboard
![Dashboard](./screenshots/Dashboard.png)

### Projects
![Projects](./screenshots/Projects.png)

### Tasks
![Tasks](./screenshots/Tasks.png)

### Profile
![Profile](./screenshots/Profile.png)

### Login
![Login](./screenshots/Login.png)

## Tech Stack

- **Framework:** [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Routing:** [React Router 7](https://reactrouter.com/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Backend/Auth:** [Supabase](https://supabase.com/)
- **Notifications:** [React Hot Toast](https://react-hot-toast.com/)
- **Language:** TypeScript

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn
- A Supabase project with configured Database and Authentication

### Installation

1. Clone the repository and navigate to the project directory:
   ```bash
   cd TaskFlow
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Set up the environment variables:
   Create a `.env` file in the root of the project and add your Supabase credentials.
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:5173](http://localhost:5173) in your browser to view the application.

## Project Structure

- `src/components/`: Reusable UI components including layouts and protected route wrappers.
- `src/pages/`: Application views corresponding to the routes (Dashboard, Projects, Tasks, etc.).
- `src/services/`: API services and database wrappers for Supabase interactions.
- `src/context/`: React Context providers (Auth context).
- `src/router.tsx`: Application routing configuration.

## Available Scripts

- `npm run dev` - Starts the Vite development server.
- `npm run build` - Builds the application for production using TypeScript and Vite.
- `npm run lint` - Runs ESLint to check for code quality and formatting issues.
- `npm run preview` - Previews the production build locally.

