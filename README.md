# 🎓 Smart Classroom Management System

A modern, robust, and feature-rich classroom management platform built with **ASP.NET Core Web API** and **Angular 19**. This system streamlines the education workflow by allowing teachers to manage attendance, assignments, and announcements, while providing students with a premium dashboard to track their academic progress.

---

## 🚀 Key Features

### 👨‍💼 Admin Role
- **Class Management**: Create and manage classes/courses.
- **User Enrollment**: Assign teachers to classes and manage student enrollments.
- **System Overview**: Access global statistics via the admin dashboard.

### 👨‍🏫 Teacher Role
- **Attendance Tracking**: Mark real-time attendance (Present, Absent, Late) with auto-save.
- **Assignment Management**: Post assignments with descriptions and due dates.
- **Grading Hub**: View student submissions (text or files) and provide instant grades.
- **Announcements**: Broadcast important notices to specific classes.

### 🎓 Student Role
- **Premium Dashboard**: Visual tracking of upcoming deadlines and recent notices.
- **Submission Portal**: Submit work via text or resource links; update submissions before deadlines.
- **Attendance History**: View chronological attendance logs with status badges.
- **Grade Tracking**: Instant visibility of teacher-provided grades.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Angular 19, Tailwind CSS 4, FontAwesome 6 |
| **Backend** | .NET 8/9 ASP.NET Core Web API |
| **Database** | MySQL / MariaDB |
| **ORM** | Entity Framework Core (Code First) |
| **Security** | JWT Bearer Authentication, Role-Based Access Control (RBAC), BCrypt Password Hashing |
| **Styling** | Modern Aesthetics, Glassmorphism, Responsive Design |

---

## ⚙️ Installation & Setup

### 1. Backend Setup (.NET API)
1. Navigate to the API directory: `cd SmartClassroom.API`
2. Update the connection string in `appsettings.json` with your MySQL credentials.
3. Apply database migrations:
   ```bash
   dotnet ef database update
   ```
4. Run the API:
   ```bash
   dotnet run
   ```
   *The API usually runs at `http://localhost:5119` (check console for exact URL).*

### 2. Frontend Setup (Angular)
1. Navigate to the UI directory: `cd smart-classroom-ui`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm start
   ```
   *Access the app at `http://localhost:4200`.*

---

## 📂 Project Structure

```text
├── SmartClassroom.Domain/         # Core Entities & Enums (Domain Layer)
├── SmartClassroom.Application/    # DTOs & Business Logic (Application Layer)
├── SmartClassroom.Infrastructure/ # Database Context & Migrations (Data Layer)
├── SmartClassroom.API/            # API Controllers & Configuration (Presentation Layer)
└── smart-classroom-ui/            # Angular Frontend App
```

---

## 🛡️ Security Implementation
- **JWT (JSON Web Tokens)**: Used for stateless authentication.
- **Interceptors**: Frontend HttpClient interceptors automatically inject the Bearer token into requests.
- **Serialization**: Enums are serialized as strings for better readability in the UI.
- **CORS**: Configured to allow secure communication between the Angular app and the .NET API.

---

## 📜 License
This project is developed for educational purposes. Feel free to explore and expand!
