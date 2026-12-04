
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentManagement.API.Data;
using StudentManagement.API.DTOs.Students;
using StudentManagement.API.Models;

namespace StudentManagement.API.Controllers;

[ApiController]
[Route("api/students")]
public class StudentController : ControllerBase
{
    private readonly StudentManagementContext _db;

    public StudentController(StudentManagementContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var students = await _db.Students
            .Select(s => new
            {
                s.StudentId,
                s.FirstName,
                s.LastName,
                s.Email,
                s.Phone,
                s.DateOfBirth,
                s.Gender,
                s.Address,
                s.DepartmentId,
                DepartmentName = s.Department.DepartmentName
            })
            .ToListAsync();

        return Ok(students);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var student = await _db.Students
            .Where(s => s.StudentId == id)
            .Select(s => new
            {
                s.StudentId,
                s.FirstName,
                s.LastName,
                s.Email,
                s.Phone,
                s.DateOfBirth,
                s.Gender,
                s.Address,
                s.DepartmentId,
                DepartmentName = s.Department.DepartmentName
            })
            .FirstOrDefaultAsync();

        if (student == null)
            return NotFound(new { message = "Student not found." });

        return Ok(student);
    }

    [HttpPost]
    public async Task<IActionResult> Create(StudentRequestDto dto)
    {
        var departmentExists = await _db.Departments
            .AnyAsync(d => d.DepartmentId == dto.DepartmentId);

        if (!departmentExists)
            return BadRequest(new { message = "Invalid department ID." });

        var emailExists = await _db.Students
            .AnyAsync(s => s.Email == dto.Email);

        if (emailExists)
            return Conflict(new { message = "Email already exists." });

        var student = new Student
        {
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Email = dto.Email,
            Phone = dto.Phone,
            DateOfBirth = dto.DateOfBirth,
            Gender = dto.Gender,
            Address = dto.Address,
            DepartmentId = dto.DepartmentId
        };

        _db.Students.Add(student);
        await _db.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = student.StudentId },
            new
            {
                student.StudentId,
                student.FirstName,
                student.LastName,
                student.Email,
                student.DepartmentId
            });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id, StudentRequestDto dto)
    {
        var student = await _db.Students.FindAsync(id);

        if (student == null)
            return NotFound(new { message = "Student not found." });

        var departmentExists = await _db.Departments
            .AnyAsync(d => d.DepartmentId == dto.DepartmentId);

        if (!departmentExists)
            return BadRequest(new { message = "Invalid department ID." });

        var emailExists = await _db.Students.AnyAsync(s =>
            s.Email == dto.Email && s.StudentId != id);

        if (emailExists)
            return Conflict(new { message = "Email already exists." });

        student.FirstName = dto.FirstName;
        student.LastName = dto.LastName;
        student.Email = dto.Email;
        student.Phone = dto.Phone;
        student.DateOfBirth = dto.DateOfBirth;
        student.Gender = dto.Gender;
        student.Address = dto.Address;
        student.DepartmentId = dto.DepartmentId;

        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var student = await _db.Students.FindAsync(id);

        if (student == null)
            return NotFound(new { message = "Student not found." });

        var hasEnrollments = await _db.Enrollments
            .AnyAsync(e => e.StudentId == id);

        if (hasEnrollments)
        {
            return Conflict(new
            {
                message = "Cannot delete a student who has enrollments."
            });
        }

        _db.Students.Remove(student);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
