# 👋 Welcome to TaskFlow ⚡ 

**Your new favorite Project Task Manager!** 

TaskFlow is a snappy, feature-rich, full-stack web application designed to make managing your daily tasks an absolute breeze. Whether you're juggling personal errands or tracking big project milestones, TaskFlow has your back. 

Built with love using **React.js** for a buttery-smooth frontend, **Node.js/Express** for a robust backend, and **MySQL** to keep all your data safe and sound.

---

## ✨ What makes TaskFlow awesome?

- **🔐 Secure Access (JWT)**: Your data is for your eyes only. Sign up and log in safely!
- **📝 Effortless Task Management**: Create new tasks, track them (Pending, In Progress, Completed), and clear them out when you're done.
- **🔍 Smart Search**: Looking for something specific? Instantly search through task titles and descriptions.
- **🏷️ Helpful Filters**: Focus on what matters by filtering tasks by their current status.
- **↕️ Flexible Sorting**: Order your tasks by Date (Newest/Oldest) or Title (A-Z/Z-A).
- **📄 Clean Pagination**: No more endless scrolling! Browse your tasks easily with 6 items per page.
- **📊 Real-time Dashboard**: Get a quick overview of your progress with live statistics on your task statuses.
- **🌗 Dark Mode**: Love working late? Toggle our sleek dark mode. Best part? It remembers your preference!
- **✅ Bulletproof Forms**: We make sure you enter the right info with strict client and server-side validations.
- **🧪 Tested & Reliable**: Rest easy knowing our API is thoroughly tested with Jest and Supertest.

---

## 📂 Peek inside the project

Here's how everything is organized:

```
project-root/ (d:\O2h)
├── backend/             # The brains of the operation 🧠
│   ├── config/          # MySQL connection magic
│   ├── controllers/     # Where the routing logic lives
│   ├── middleware/      # JWT security checks
│   ├── models/          # Database interactions
│   ├── routes/          # API endpoint maps
│   └── tests/           # Making sure things don't break
├── frontend/            # The pretty face of the app 🎨
│   ├── public/          # Static assets like images
│   └── src/
│       ├── components/  # Reusable UI blocks (Navbar, Stats, etc.)
│       ├── pages/       # Full views (Dashboard, Login, etc.)
│       └── services/    # How the frontend talks to the backend
├── .gitignore           # Ignored files for git
├── README.md            # This documentation file!
└── schema.sql           # Database schema setup
```

---

## 🚀 Let's get you set up!

Ready to take TaskFlow for a spin? Let's get it running on your local machine.

### What you'll need:
- **Node.js** (v16.0 or higher is your best bet)
- **MySQL Server** (up and running on your localhost)

### Step 1: Database Setup 🗄️
Out of the box, our backend looks for a MySQL server on `localhost:3306` with the user `root` and *no password*. 

If you use a password (which is good practice!):
1. Pop open the `backend/.env` file.
2. Add your password like so:
   ```env
   DB_PASSWORD=your_super_secret_password
   ```
*Fun fact: TaskFlow is smart enough to auto-create the `task_manager` database and necessary tables (`users`, `tasks`) when you start it up!*

### Step 2: Fire up the Backend ⚙️
Open up your terminal and dive into the project folder:
```bash
cd backend
npm install
npm start
```
*Boom! The backend server is now listening on `http://localhost:5000`.*
*(Want to run the tests? Just type `npm test`!)*

### Step 3: Launch the Frontend 🌐
Open a **new** terminal window and run:
```bash
cd frontend
npm install
npm run dev
```
*Awesome! The React app is now live at `http://localhost:5173` (check your terminal if it picks a different port).*

---

## 🔌 API Documentation (For the tech-savvy)

If you're looking to integrate or explore the API, here's what you need to know.
**Note:** All task endpoints (except for signing up and logging in) require an `Authorization: Bearer <JWT_TOKEN>` header.

### 🔐 Authentication

- **Sign Up**: `POST /api/auth/register`
  Create a brand new account! Send over a `username` and `password` in the body.
- **Log In**: `POST /api/auth/login`
  Welcome back! Send your `username` and `password` to grab your JWT token.

### 📋 Managing Tasks

- **Get Your Tasks**: `GET /api/tasks`
  Fetch your tasks. You can even pass query parameters like `q` (search), `status`, `sortBy`, `order`, `page`, and `limit` to customize the results!
- **Create a Task**: `POST /api/tasks`
  Got something new to do? Send a `title`, `description`, and `status`.
- **Update a Task**: `PUT /api/tasks/:id`
  Change a task's status (e.g., to "Completed").
- **Delete a Task**: `DELETE /api/tasks/:id`
  Remove a task completely when you no longer need it.
- **Get Stats**: `GET /api/tasks/stats`
  Grab your personal task statistics (Total, Pending, In Progress, Completed).

---

## 🧠 A Few Assumptions We Made

Just to keep things transparent, here's how we set things up under the hood:
1. **Your Data is Yours**: Tasks are strictly linked to the logged-in user. You can only ever see, edit, or delete *your own* tasks. Privacy first!
2. **Auto-Magic DB**: We assume your MySQL server is running locally so our app can automatically create its own database and tables on startup.
3. **Default Statuses**: If you create a task and don't specify a status, we assume it's `Pending`. 
4. **Descriptive Tasks**: To make sure tasks are actually helpful, descriptions must be at least 20 characters long. This is checked on both the frontend and backend!

Enjoy getting things done with TaskFlow! 🎉
