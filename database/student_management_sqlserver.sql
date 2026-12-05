

USE StudentManagement;
GO

-- 1. DEPARTMENT
CREATE TABLE department (
    department_id   INT IDENTITY(1,1) PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    location        VARCHAR(100)
);
GO

-- 2. STUDENT
CREATE TABLE student (
    student_id      INT IDENTITY(1,1) PRIMARY KEY,
    first_name      VARCHAR(50) NOT NULL,
    last_name       VARCHAR(50) NOT NULL,
    email           VARCHAR(120) NOT NULL UNIQUE,
    phone           VARCHAR(20),
    date_of_birth   DATE,
    gender          VARCHAR(15),
    address         VARCHAR(200),
    department_id   INT NOT NULL,
    CONSTRAINT FK_student_department
        FOREIGN KEY (department_id) REFERENCES department(department_id)
);
GO

-- 3. INSTRUCTOR
CREATE TABLE instructor (
    instructor_id   INT IDENTITY(1,1) PRIMARY KEY,
    instructor_name VARCHAR(100) NOT NULL,
    email           VARCHAR(120) NOT NULL UNIQUE,
    phone           VARCHAR(20),
    department_id   INT NOT NULL,
    CONSTRAINT FK_instructor_department
        FOREIGN KEY (department_id) REFERENCES department(department_id)
);
GO

-- 4. COURSE
CREATE TABLE course (
    course_id       INT IDENTITY(1,1) PRIMARY KEY,
    course_name     VARCHAR(100) NOT NULL,
    course_code     VARCHAR(20) NOT NULL UNIQUE,
    credit_hours    INT NOT NULL,
    department_id   INT NOT NULL,
    instructor_id   INT NOT NULL,
    CONSTRAINT CK_course_credit_hours
        CHECK (credit_hours BETWEEN 1 AND 6),
    CONSTRAINT FK_course_department
        FOREIGN KEY (department_id) REFERENCES department(department_id),
    CONSTRAINT FK_course_instructor
        FOREIGN KEY (instructor_id) REFERENCES instructor(instructor_id)
);
GO

-- 5. ENROLLMENT: junction table between STUDENT and COURSE
CREATE TABLE enrollment (
    enrollment_id   INT IDENTITY(1,1) PRIMARY KEY,
    student_id      INT NOT NULL,
    course_id       INT NOT NULL,
    enrollment_date DATE NOT NULL
        CONSTRAINT DF_enrollment_date DEFAULT (CONVERT(DATE, GETDATE())),
    CONSTRAINT FK_enrollment_student
        FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE,
    CONSTRAINT FK_enrollment_course
        FOREIGN KEY (course_id) REFERENCES course(course_id) ON DELETE CASCADE,
    CONSTRAINT uq_enrollment_student_course UNIQUE (student_id, course_id)
);
GO

-- 6. ATTENDANCE: one enrollment can have many attendance records
CREATE TABLE attendance (
    attendance_id   INT IDENTITY(1,1) PRIMARY KEY,
    enrollment_id   INT NOT NULL,
    attendance_date DATE NOT NULL,
    status          VARCHAR(20) NOT NULL,
    CONSTRAINT CK_attendance_status
        CHECK (status IN ('Present', 'Absent', 'Late', 'Excused')),
    CONSTRAINT FK_attendance_enrollment
        FOREIGN KEY (enrollment_id) REFERENCES enrollment(enrollment_id) ON DELETE CASCADE,
    CONSTRAINT uq_attendance_enrollment_date UNIQUE (enrollment_id, attendance_date)
);
GO

-- 7. GRADE: each enrollment can have zero or one grade
CREATE TABLE grade (
    grade_id        INT IDENTITY(1,1) PRIMARY KEY,
    enrollment_id   INT NOT NULL UNIQUE,
    total_grade     DECIMAL(5,2) NOT NULL,
    letter_grade    VARCHAR(5),
    CONSTRAINT CK_grade_total CHECK (total_grade BETWEEN 0 AND 100),
    CONSTRAINT FK_grade_enrollment
        FOREIGN KEY (enrollment_id) REFERENCES enrollment(enrollment_id) ON DELETE CASCADE
);
GO

-- SAMPLE DATA
-- Insert order respects the foreign-key dependencies.

INSERT INTO department (department_name, location) VALUES
('Computer Science', 'Building A - Floor 1'),
('Information Systems', 'Building A - Floor 2'),
('Artificial Intelligence', 'Building B - Floor 1'),
('Cyber Security', 'Building B - Floor 2'),
('Data Science', 'Building C - Floor 1');
GO

INSERT INTO instructor (instructor_name, email, phone, department_id) VALUES
('Dr. Hossam Ismail', 'hossam.ismail@mti.edu.eg', '01012345601', 2),
('Dr. Mona Farouk', 'mona.farouk@mti.edu.eg', '01012345602', 1),
('Dr. Khaled Mansour', 'khaled.mansour@mti.edu.eg', '01012345603', 3),
('Dr. Sara Adel', 'sara.adel@mti.edu.eg', '01012345604', 1),
('Dr. Tarek Hassan', 'tarek.hassan@mti.edu.eg', '01012345605', 4),
('Dr. Nadia Samir', 'nadia.samir@mti.edu.eg', '01012345606', 5);
GO

INSERT INTO student
(first_name, last_name, email, phone, date_of_birth, gender, address, department_id) VALUES
('Ahmed', 'Mohamed', 'ahmed.mohamed@student.mti.edu.eg', '01001112201', '2005-03-14', 'Male', 'Cairo', 1),
('Salma', 'Hassan', 'salma.hassan@student.mti.edu.eg', '01001112202', '2005-07-21', 'Female', 'Giza', 2),
('Omar', 'Ali', 'omar.ali@student.mti.edu.eg', '01001112203', '2004-11-02', 'Male', 'Alexandria', 1),
('Nourhan', 'Mahmoud', 'nourhan.mahmoud@student.mti.edu.eg', '01001112204', '2005-01-30', 'Female', 'Cairo', 3),
('Youssef', 'Khaled', 'youssef.khaled@student.mti.edu.eg', '01001112205', '2004-09-18', 'Male', 'Giza', 4),
('Mariam', 'Ibrahim', 'mariam.ibrahim@student.mti.edu.eg', '01001112206', '2005-05-09', 'Female', 'Mansoura', 5),
('Mostafa', 'Adel', 'mostafa.adel@student.mti.edu.eg', '01001112207', '2004-12-25', 'Male', 'Cairo', 1),
('Habiba', 'Samir', 'habiba.samir@student.mti.edu.eg', '01001112208', '2005-02-11', 'Female', 'Tanta', 2),
('Karim', 'Tarek', 'karim.tarek@student.mti.edu.eg', '01001112209', '2004-08-03', 'Male', 'Giza', 4),
('Amira', 'Wael', 'amira.wael@student.mti.edu.eg', '01001112210', '2005-06-27', 'Female', 'Cairo', 5);
GO

INSERT INTO course (course_name, course_code, credit_hours, department_id, instructor_id) VALUES
('Database Systems 1', 'IS201', 3, 2, 1),
('Data Structures', 'CS201', 3, 1, 2),
('Object Oriented Programming', 'CS101', 3, 1, 4),
('Machine Learning', 'AI301', 3, 3, 3),
('Computer Networks', 'CY201', 3, 4, 5),
('Data Mining', 'DS301', 3, 5, 6),
('Operating Systems', 'CS301', 3, 1, 2),
('Systems Analysis and Design', 'IS101', 2, 2, 1);
GO

INSERT INTO enrollment (student_id, course_id, enrollment_date) VALUES
(1, 1, '2026-09-20'), (1, 2, '2026-09-20'),
(2, 1, '2026-09-21'), (2, 8, '2026-09-21'),
(3, 2, '2026-09-22'), (3, 3, '2026-09-22'),
(4, 4, '2026-09-23'), (5, 5, '2026-09-23'),
(5, 3, '2026-09-24'), (6, 6, '2026-09-24'),
(7, 7, '2026-09-25'), (7, 2, '2026-09-25'),
(8, 1, '2026-09-26'), (9, 5, '2026-09-26'),
(10, 6, '2026-09-27'), (10, 4, '2026-09-27');
GO

INSERT INTO attendance (enrollment_id, attendance_date, status) VALUES
(1, '2026-10-04', 'Present'), (1, '2026-10-11', 'Present'), (1, '2026-10-18', 'Late'),
(2, '2026-10-04', 'Present'), (2, '2026-10-11', 'Absent'), (2, '2026-10-18', 'Present'),
(3, '2026-10-04', 'Present'), (3, '2026-10-11', 'Present'), (3, '2026-10-18', 'Present'),
(4, '2026-10-04', 'Excused'), (4, '2026-10-11', 'Present'), (4, '2026-10-18', 'Present'),
(5, '2026-10-04', 'Absent'), (5, '2026-10-11', 'Late'), (5, '2026-10-18', 'Present'),
(6, '2026-10-04', 'Present'), (6, '2026-10-11', 'Present'),
(7, '2026-10-04', 'Present'), (7, '2026-10-11', 'Absent');
GO

INSERT INTO grade (enrollment_id, total_grade, letter_grade) VALUES
(1, 96.5, 'A+'), (2, 88, 'B+'), (3, 91, 'A'), (4, 72.5, 'C'),
(5, 84, 'B'), (6, 67, 'D'), (7, 78, 'C+'), (8, 59, 'F'),
(9, 93, 'A'), (10, 81.5, 'B'), (11, 76, 'C+'), (12, 89, 'B+'), (13, 64, 'D');
GO

-- ROW COUNTS: expected department=5, instructor=6, student=10,
-- course=8, enrollment=16, attendance=19, grade=13.
SELECT 'department' AS table_name, COUNT(*) AS row_count FROM department
UNION ALL SELECT 'student', COUNT(*) FROM student
UNION ALL SELECT 'instructor', COUNT(*) FROM instructor
UNION ALL SELECT 'course', COUNT(*) FROM course
UNION ALL SELECT 'enrollment', COUNT(*) FROM enrollment
UNION ALL SELECT 'attendance', COUNT(*) FROM attendance
UNION ALL SELECT 'grade', COUNT(*) FROM grade
ORDER BY table_name;
GO
