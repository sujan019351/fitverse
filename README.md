# FitVerse – Smart Fitness & Nutrition Platform

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) smart fitness, workout, Indian nutrition, and body-metrics tracking platform.

## Tech Stack

- **Frontend:** React 18 (Vite), Tailwind CSS, React Router, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT Authentication, bcryptjs, express-validator

## Features

- **Dark Fitness Dashboard (`#050505` / `#D6FF80` / `#36E6B5`):** Activity Overview, Fitness Overview (Calories & Macros), Fitness Goals, Recommended Workouts, Fitness Statistics (Steps, Active Time, Manual Heart Rate), Progress Tracker (Weight & BMI charts), and Recommended Foods.
- **Auth & Smart Onboarding:** JWT login/registration, secure bcrypt hashing, onboarding biometrics collection, and live **Mifflin-St Jeor** BMR, BMI, TDEE, Calorie, and Macro targets.
- **Workout Module:** Exercise library across Chest, Back, Shoulders, Arms, Legs, and Cardio; Beginner/Intermediate/Advanced plans; Start & Complete session timer; Workout History.
- **Indian Nutrition Module:** Built-in food database (Rice, Dal, Roti, Paneer, Eggs, Chicken, Milk, Curd, Oats, Banana, Sabzi, Sprouts, Poha, Besan Chilla, etc.), meal-slot tracking (Breakfast, Lunch, Dinner, Snacks), edit/delete entries, and smart food recommendations for remaining calories & protein.
- **Progress & Hydration:** Weight & BMI trends (Weekly/Monthly), body measurements, optional progress photos, and daily water intake tracker.
- **Admin Panel:** Role-protected dashboard for platform stats, user management, food database CRUD, exercise CRUD, and workout plan creation.

## Environment Variables

### `server/.env`
```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/fitverse
JWT_SECRET=fitverse_super_secret_jwt_key_change_in_production_2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### `client/.env`
```env
VITE_API_URL=http://localhost:5001/api
```

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Ensure MongoDB is running** on `mongodb://127.0.0.1:27017`.

3. **Seed sample foods, exercises, workout plans, and demo accounts:**
   ```bash
   npm run seed
   ```

4. **Start backend & frontend in development mode:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5001/api`

## Demo Credentials (from `npm run seed`)

- **Athlete Account:** `demo@fitverse.io` / `Password123!`
- **Admin Account:** `admin@fitverse.io` / `AdminPassword123!`
