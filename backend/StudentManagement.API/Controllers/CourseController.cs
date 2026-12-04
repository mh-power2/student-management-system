
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentManagement.API.Data;
using StudentManagement.API.DTOs.Courses;
using StudentManagement.API.Models;

namespace StudentManagement.API.Controllers;

[ApiController]
[Route("api/courses")]
public class CourseController : ControllerBase
{
    private readonly StudentManagementContext _db;

    public CourseController(StudentManagementContext db)
    {
        _db = db;
    }

    // GET: api/courses
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var courses = await _db.Courses
            .Select(c => new
            {
                c.CourseId,
                c.CourseName,
                c.CourseCode,
                c.CreditHours,
                c.DepartmentId,
                DepartmentName = c.Department.DepartmentName,
                c.InstructorId,
                InstructorName = c.Instructor.InstructorName
            })
            .ToListAsync();

        return Ok(courses);
    }

    // GET: api/courses/1
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var course = await _db.Courses
            .Where(c => c.CourseId == id)
            .Select(c => new
            {
                c.CourseId,
                c.CourseName,
                c.CourseCode,
                c.CreditHours,
                c.DepartmentId,
                DepartmentName = c.Department.DepartmentName,
                c.InstructorId,
                InstructorName = c.Instructor.InstructorName
            })
            .FirstOrDefaultAsync();

        if (course == null)
            return NotFound(new { message = "Course not found." });

        return Ok(course);
    }

    // POST: api/courses
    [HttpPost]
    public async Task<IActionResult> Create(CourseRequestDto dto)
    {
        var departmentExists = await _db.Departments
            .AnyAsync(d => d.DepartmentId == dto.DepartmentId);

        if (!departmentExists)
            return BadRequest(new { message = "Invalid department ID." });

        var instructorExists = await _db.Instructors
            .AnyAsync(i => i.InstructorId == dto.InstructorId);

        if (!instructorExists)
            return BadRequest(new { message = "Invalid instructor ID." });

        var codeExists = await _db.Courses
            .AnyAsync(c => c.CourseCode == dto.CourseCode);

        if (codeExists)
            return Conflict(new { message = "Course code already exists." });

        var course = new Course
        {
            CourseName = dto.CourseName,
            CourseCode = dto.CourseCode,
            CreditHours = dto.CreditHours,
            DepartmentId = dto.DepartmentId,
            InstructorId = dto.InstructorId
        };

        _db.Courses.Add(course);
        await _db.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = course.CourseId },
            new
            {
                course.CourseId,
                course.CourseName,
                course.CourseCode,
                course.CreditHours,
                course.DepartmentId,
                course.InstructorId
            });
    }

    // PUT: api/courses/1
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id, CourseRequestDto dto)
    {
        var course = await _db.Courses.FindAsync(id);

        if (course == null)
            return NotFound(new { message = "Course not found." });

        var departmentExists = await _db.Departments
            .AnyAsync(d => d.DepartmentId == dto.DepartmentId);

        if (!departmentExists)
            return BadRequest(new { message = "Invalid department ID." });

        var instructorExists = await _db.Instructors
            .AnyAsync(i => i.InstructorId == dto.InstructorId);

        if (!instructorExists)
            return BadRequest(new { message = "Invalid instructor ID." });

        var codeExists = await _db.Courses.AnyAsync(c =>
            c.CourseCode == dto.CourseCode &&
            c.CourseId != id);

        if (codeExists)
            return Conflict(new { message = "Course code already exists." });

        course.CourseName = dto.CourseName;
        course.CourseCode = dto.CourseCode;
        course.CreditHours = dto.CreditHours;
        course.DepartmentId = dto.DepartmentId;
        course.InstructorId = dto.InstructorId;

        await _db.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/courses/1
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var course = await _db.Courses.FindAsync(id);

        if (course == null)
            return NotFound(new { message = "Course not found." });

        var hasEnrollments = await _db.Enrollments
            .AnyAsync(e => e.CourseId == id);

        if (hasEnrollments)
        {
            return Conflict(new
            {
                message = "Cannot delete a course that has enrollments."
            });
        }

        _db.Courses.Remove(course);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
