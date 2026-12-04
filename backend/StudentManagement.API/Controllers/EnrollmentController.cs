
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentManagement.API.Data;
using StudentManagement.API.DTOs.Enrollments;
using StudentManagement.API.Models;

namespace StudentManagement.API.Controllers;

[ApiController]
[Route("api/enrollments")]
public class EnrollmentController : ControllerBase
{
    private readonly StudentManagementContext _db;

    public EnrollmentController(StudentManagementContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var enrollments = await _db.Enrollments
            .Select(e => new
            {
                e.EnrollmentId,
                e.StudentId,
                StudentName = e.Student.FirstName + " " + e.Student.LastName,
                e.CourseId,
                CourseName = e.Course.CourseName,
                e.EnrollmentDate
            })
            .ToListAsync();

        return Ok(enrollments);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var enrollment = await _db.Enrollments
            .Where(e => e.EnrollmentId == id)
            .Select(e => new
            {
                e.EnrollmentId,
                e.StudentId,
                StudentName = e.Student.FirstName + " " + e.Student.LastName,
                e.CourseId,
                CourseName = e.Course.CourseName,
                e.EnrollmentDate
            })
            .FirstOrDefaultAsync();

        if (enrollment == null)
            return NotFound(new { message = "Enrollment not found." });

        return Ok(enrollment);
    }

    [HttpPost]
    public async Task<IActionResult> Create(EnrollmentRequestDto dto)
    {
        var studentExists = await _db.Students
            .AnyAsync(s => s.StudentId == dto.StudentId);

        if (!studentExists)
            return BadRequest(new { message = "Invalid student ID." });

        var courseExists = await _db.Courses
            .AnyAsync(c => c.CourseId == dto.CourseId);

        if (!courseExists)
            return BadRequest(new { message = "Invalid course ID." });

        var alreadyEnrolled = await _db.Enrollments.AnyAsync(e =>
            e.StudentId == dto.StudentId &&
            e.CourseId == dto.CourseId);

        if (alreadyEnrolled)
        {
            return Conflict(new
            {
                message = "Student is already enrolled in this course."
            });
        }

        var enrollment = new Enrollment
        {
            StudentId = dto.StudentId,
            CourseId = dto.CourseId,
            EnrollmentDate = dto.EnrollmentDate ??
                DateOnly.FromDateTime(DateTime.Today)
        };

        _db.Enrollments.Add(enrollment);
        await _db.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = enrollment.EnrollmentId },
            new
            {
                enrollment.EnrollmentId,
                enrollment.StudentId,
                enrollment.CourseId,
                enrollment.EnrollmentDate
            });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id, EnrollmentRequestDto dto)
    {
        var enrollment = await _db.Enrollments.FindAsync(id);

        if (enrollment == null)
            return NotFound(new { message = "Enrollment not found." });

        var studentExists = await _db.Students
            .AnyAsync(s => s.StudentId == dto.StudentId);

        if (!studentExists)
            return BadRequest(new { message = "Invalid student ID." });

        var courseExists = await _db.Courses
            .AnyAsync(c => c.CourseId == dto.CourseId);

        if (!courseExists)
            return BadRequest(new { message = "Invalid course ID." });

        var duplicate = await _db.Enrollments.AnyAsync(e =>
            e.StudentId == dto.StudentId &&
            e.CourseId == dto.CourseId &&
            e.EnrollmentId != id);

        if (duplicate)
        {
            return Conflict(new
            {
                message = "Student is already enrolled in this course."
            });
        }

        enrollment.StudentId = dto.StudentId;
        enrollment.CourseId = dto.CourseId;

        if (dto.EnrollmentDate.HasValue)
            enrollment.EnrollmentDate = dto.EnrollmentDate.Value;

        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var enrollment = await _db.Enrollments.FindAsync(id);

        if (enrollment == null)
            return NotFound(new { message = "Enrollment not found." });

        var hasAttendance = await _db.Attendances
            .AnyAsync(a => a.EnrollmentId == id);

        var hasGrade = await _db.Grades
            .AnyAsync(g => g.EnrollmentId == id);

        if (hasAttendance || hasGrade)
        {
            return Conflict(new
            {
                message = "Cannot delete an enrollment that has attendance records or a grade."
            });
        }

        _db.Enrollments.Remove(enrollment);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
