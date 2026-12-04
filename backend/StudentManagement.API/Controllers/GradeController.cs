
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentManagement.API.Data;
using StudentManagement.API.DTOs.Grades;
using StudentManagement.API.Models;

namespace StudentManagement.API.Controllers;

[ApiController]
[Route("api/grades")]
public class GradeController : ControllerBase
{
    private readonly StudentManagementContext _db;

    public GradeController(StudentManagementContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var grades = await _db.Grades
            .Select(g => new
            {
                g.GradeId,
                g.EnrollmentId,
                StudentName = g.Enrollment.Student.FirstName + " " +
                              g.Enrollment.Student.LastName,
                CourseName = g.Enrollment.Course.CourseName,
                g.TotalGrade,
                g.LetterGrade
            })
            .ToListAsync();

        return Ok(grades);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var grade = await _db.Grades
            .Where(g => g.GradeId == id)
            .Select(g => new
            {
                g.GradeId,
                g.EnrollmentId,
                StudentName = g.Enrollment.Student.FirstName + " " +
                              g.Enrollment.Student.LastName,
                CourseName = g.Enrollment.Course.CourseName,
                g.TotalGrade,
                g.LetterGrade
            })
            .FirstOrDefaultAsync();

        if (grade == null)
            return NotFound(new { message = "Grade not found." });

        return Ok(grade);
    }

    [HttpPost]
    public async Task<IActionResult> Create(GradeRequestDto dto)
    {
        var enrollmentExists = await _db.Enrollments
            .AnyAsync(e => e.EnrollmentId == dto.EnrollmentId);

        if (!enrollmentExists)
            return BadRequest(new { message = "Invalid enrollment ID." });

        var gradeExists = await _db.Grades
            .AnyAsync(g => g.EnrollmentId == dto.EnrollmentId);

        if (gradeExists)
        {
            return Conflict(new
            {
                message = "A grade already exists for this enrollment."
            });
        }

        var grade = new Grade
        {
            EnrollmentId = dto.EnrollmentId,
            TotalGrade = dto.TotalGrade,
            LetterGrade = dto.LetterGrade
        };

        _db.Grades.Add(grade);
        await _db.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = grade.GradeId },
            new
            {
                grade.GradeId,
                grade.EnrollmentId,
                grade.TotalGrade,
                grade.LetterGrade
            });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id, GradeRequestDto dto)
    {
        var grade = await _db.Grades.FindAsync(id);

        if (grade == null)
            return NotFound(new { message = "Grade not found." });

        var enrollmentExists = await _db.Enrollments
            .AnyAsync(e => e.EnrollmentId == dto.EnrollmentId);

        if (!enrollmentExists)
            return BadRequest(new { message = "Invalid enrollment ID." });

        var duplicate = await _db.Grades.AnyAsync(g =>
            g.EnrollmentId == dto.EnrollmentId &&
            g.GradeId != id);

        if (duplicate)
        {
            return Conflict(new
            {
                message = "A grade already exists for this enrollment."
            });
        }

        grade.EnrollmentId = dto.EnrollmentId;
        grade.TotalGrade = dto.TotalGrade;
        grade.LetterGrade = dto.LetterGrade;

        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var grade = await _db.Grades.FindAsync(id);

        if (grade == null)
            return NotFound(new { message = "Grade not found." });

        _db.Grades.Remove(grade);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
