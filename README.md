<div align="center">

# 🎓 CampusFlow
### Student Management System

A web-based academic management system for organizing students, departments, instructors, courses, enrollments, attendance, and grades.

<br/>

![.NET](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet&logoColor=white)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Build%20Tool-646CFF?logo=vite&logoColor=white)
![SQL Server](https://img.shields.io/badge/Database-SQL%20Server-CC2927?logo=microsoftsqlserver&logoColor=white)

</div>

---

## 📌 About the Project

**CampusFlow** is a Student Management System built with a React frontend, an ASP.NET Core Web API backend, and Microsoft SQL Server.

The application brings core academic administration into one place. Its modules cover:

- **Students** — maintain student records and department assignments.
- **Departments** — manage academic departments.
- **Instructors** — maintain instructor records and department assignments.
- **Courses** — manage courses, credit hours, departments, and instructors.
- **Enrollments** — connect students with the courses they take.
- **Attendance** — record attendance for course enrollments.
- **Grades** — store grade information for enrollments.
- **Dashboard** — display an overview using data retrieved from the API.

## 🧰 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | ASP.NET Core Web API, .NET 10 |
| Data access | Entity Framework Core |
| Database | Microsoft SQL Server |
| API description | OpenAPI |

---

## 🏛️ System Architecture

CampusFlow uses a **three-layer architecture**. The browser-based React application sends HTTP requests to the ASP.NET Core API. The API uses Entity Framework Core to access the SQL Server database.

```mermaid
flowchart TB
    U["👤 User"] --> B["🌐 Web Browser"]
    B --> FE["React + Vite Frontend<br/>Tailwind CSS"]
    FE <-->|"HTTP / JSON<br/>REST API"| API["ASP.NET Core Web API<br/>.NET 10"]
    API --> C["API Controllers"]
    C --> DTO["DTOs / Request & Response Models"]
    C --> EF["Entity Framework Core"]
    EF <-->|"SQL queries"| DB[("Microsoft SQL Server<br/>StudentManagement")]

    DB --- T1["Departments"]
    DB --- T2["Students"]
    DB --- T3["Instructors"]
    DB --- T4["Courses"]
    DB --- T5["Enrollments"]
    DB --- T6["Attendance"]
    DB --- T7["Grades"]
```

### Request Flow

1. A user opens CampusFlow in a web browser.
2. The React frontend displays the relevant page and sends an HTTP request to the API.
3. An ASP.NET Core controller handles the request.
4. The backend uses Entity Framework Core to read or update SQL Server data.
5. The API returns a response, typically as JSON.
6. The frontend updates the displayed information.

### Main Data Relationships

```mermaid
erDiagram
    DEPARTMENT ||--o{ STUDENT : has
    DEPARTMENT ||--o{ INSTRUCTOR : has
    DEPARTMENT ||--o{ COURSE : offers
    INSTRUCTOR ||--o{ COURSE : teaches
    STUDENT ||--o{ ENROLLMENT : registers
    COURSE ||--o{ ENROLLMENT : contains
    ENROLLMENT ||--o{ ATTENDANCE : records
    ENROLLMENT ||--o| GRADE : receives

    DEPARTMENT {
        int DepartmentId PK
        string DepartmentName
    }
    STUDENT {
        int StudentId PK
        string FirstName
        string LastName
        string Email
        int DepartmentId FK
    }
    INSTRUCTOR {
        int InstructorId PK
        string InstructorName
        string Email
        int DepartmentId FK
    }
    COURSE {
        int CourseId PK
        string CourseName
        string CourseCode
        int CreditHours
        int DepartmentId FK
        int InstructorId FK
    }
    ENROLLMENT {
        int EnrollmentId PK
        int StudentId FK
        int CourseId FK
        date EnrollmentDate
    }
    ATTENDANCE {
        int AttendanceId PK
        int EnrollmentId FK
        date AttendanceDate
        string Status
    }
    GRADE {
        int GradeId PK
        int EnrollmentId FK
        decimal TotalGrade
        string LetterGrade
    }
```

---

## 📁 Repository Structure

```text
StudentManagementSystem/
│
├── backend/
│   └── StudentManagement.API/
│       ├── Controllers/       # API endpoints
│       ├── Data/              # Entity Framework Core DbContext
│       ├── DTOs/               # API request and response models
│       ├── Models/             # Entity models
│       ├── Program.cs          # Application startup and service setup
│       └── StudentManagement.API.csproj
│
├── database/
│   └── student_management_sqlserver.sql
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Shared UI components
│   │   ├── pages/              # Application pages
│   │   ├── services/           # API communication
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
└── README.md
```

---

# 🚀 Getting Started

Follow these instructions to run CampusFlow locally.

## 1. Prerequisites

Install the following:

| Requirement | Purpose |
|---|---|
| [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) | Build and run the backend |
| [Node.js (LTS)](https://nodejs.org/) | Run the frontend tooling |
| [Microsoft SQL Server](https://www.microsoft.com/sql-server/sql-server-downloads) | Store application data |
| [SQL Server Management Studio](https://learn.microsoft.com/sql/ssms/download-sql-server-management-studio-ssms) | Create and manage the database |
| [Git](https://git-scm.com/downloads) | Clone and manage the repository |

> **Note:** The commands below use PowerShell on Windows. If you use a different operating system, adjust directory paths and shell syntax accordingly.

## 2. Clone the Repository

```powershell
git clone https://github.com/mh-power2/student-management-system.git
cd student-management-system
```

## 3. Set Up SQL Server

### 3.1 Start SQL Server

Make sure your SQL Server service is running. You can use a local SQL Server Developer or Express instance.

### 3.2 Create the Database

Open SQL Server Management Studio (SSMS), connect to your SQL Server instance, and execute:

```sql
CREATE DATABASE StudentManagement;
```

### 3.3 Create and Populate the Tables

1. Open `database/student_management_sqlserver.sql` in SSMS.
2. Select the `StudentManagement` database.
3. Execute the script.
4. Check the **Messages** tab and verify that the tables and sample records were created.

The script creates the application's tables and inserts sample data. Run it against a new, empty `StudentManagement` database. Do not execute it again over an existing populated database unless you have intentionally prepared that database for a fresh setup.

## 4. Configure and Run the Backend

Open a **new PowerShell terminal** from the repository root:

```powershell
cd backend/StudentManagement.API
```

### 4.1 Restore Dependencies

```powershell
dotnet restore
```

### 4.2 Configure the Database Connection

Initialize .NET User Secrets if they have not already been initialized for this project:

```powershell
dotnet user-secrets init
```

Set the connection string:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=YOUR_SERVER_NAME;Database=StudentManagement;Trusted_Connection=True;TrustServerCertificate=True;"
```

Replace `YOUR_SERVER_NAME` with your SQL Server instance name.

For example, a local SQL Server Express instance may look like:

```text
DESKTOP-NAME\SQLEXPRESS
```

Use the actual server/instance name shown in your SSMS connection window. If you use SQL Server authentication instead of Windows authentication, configure the connection string for your own SQL Server login and keep the credentials out of Git.

### 4.3 Build the Backend

```powershell
dotnet build
```

### 4.4 Run the API

```powershell
dotnet run
```

Keep this terminal open while using the frontend.

The frontend's configured API base URL is:

```text
http://localhost:5103/api
```

If the backend starts on a different address or port, update the frontend API configuration to match. The backend CORS policy must also allow the frontend origin, normally `http://localhost:5173`.

## 5. Configure and Run the Frontend

Open a **second PowerShell terminal** from the repository root:

```powershell
cd frontend
```

### 5.1 Install Packages

```powershell
npm install
```

### 5.2 Start the Development Server

```powershell
npm run dev
```

Vite normally displays a local address similar to:

```text
http://localhost:5173
```

Open that address in your browser.

### 5.3 Create a Production Build

To verify and build the frontend:

```powershell
npm run build
```

---

## ▶️ Run the Complete Application

Start the application in this order:

| Step | Component | Action |
|---|---|---|
| 1 | SQL Server | Start the database service |
| 2 | Database | Make sure `StudentManagement` is created and populated |
| 3 | Backend | Run `dotnet run` from `backend/StudentManagement.API` |
| 4 | Frontend | Run `npm run dev` from `frontend` |
| 5 | Browser | Open `http://localhost:5173` |

**Keep both terminal windows open:** one for the backend and one for the frontend.

---

## 🔌 API Resources

The backend exposes the following resource endpoints:

| Module | Endpoint |
|---|---|
| Students | `GET /api/students` |
| Departments | `GET /api/departments` |
| Instructors | `GET /api/instructors` |
| Courses | `GET /api/courses` |
| Enrollments | `GET /api/enrollments` |
| Attendance | `GET /api/attendance` |
| Grades | `GET /api/grades` |

The endpoints above show the resource paths and their GET operations. Other supported operations depend on the corresponding API controller.

Example local request:

```text
http://localhost:5103/api/students
```

---

## 🧪 Troubleshooting

### Frontend cannot connect to the API

- Confirm that the backend is running.
- Check that the API base URL in the frontend matches the backend address and port.
- Check the browser developer console and the backend terminal for errors.
- Confirm that the backend CORS configuration allows `http://localhost:5173`.

### SQL Server connection fails

- Confirm that the SQL Server service is running.
- Verify the server/instance name in the connection string.
- Confirm that the `StudentManagement` database exists.
- Confirm that the connection string is stored in the backend project's User Secrets.

### Database tables or sample data are missing

- Open the SQL script in SSMS.
- Select the correct database before executing it.
- Review the execution messages for errors.
- Avoid rerunning the setup script against an already populated database without preparing a clean database first.

### Frontend dependencies or build fail

From the `frontend` directory, try:

```powershell
npm install
npm run build
```

### Backend build fails

From the `backend/StudentManagement.API` directory, try:

```powershell
dotnet restore
dotnet build
```

---

## 🔐 Configuration and Security

- Do not commit database passwords, credentials, API keys, or other secrets.
- Use .NET User Secrets for local development configuration.
- Each developer should configure their own SQL Server instance name.
- Keep the frontend API URL and backend CORS origin aligned.
- Back up the database before making destructive schema or data changes.

---

## 👩‍💻 Author

**Malak Mekkawy**

---

<div align="center">

### CampusFlow
*Bringing academic information together.*

</div>
