
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentManagement.API.Data;
using StudentManagement.API.DTOs.Instructors;
using StudentManagement.API.Models;

namespace StudentManagement.API.Controllers;

[ApiController]
[Route("api/instructors")]
public class InstructorController : ControllerBase
{
    private readonly StudentManagementContext _db;

    public InstructorController(StudentManagementContext db)
    {
        _db = db;
    }

    // GET: api/instructors
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var instructors = await _db.Instructors
            .Select(i => new
            {
                i.InstructorId,
                i.InstructorName,
                i.Email,
                i.Phone,
                i.DepartmentId,
                DepartmentName = i.Department.DepartmentName
            })
            .ToListAsync();

        return Ok(instructors);
    }

    // GET: api/instructors/1
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var instructor = await _db.Instructors
            .Where(i => i.InstructorId == id)
            .Select(i => new
            {
                i.InstructorId,
                i.InstructorName,
                i.Email,
                i.Phone,
                i.DepartmentId,
                DepartmentName = i.Department.DepartmentName
            })
            .FirstOrDefaultAsync();

        if (instructor == null)
            return NotFound(new { message = "Instructor not found." });

        return Ok(instructor);
    }

    // POST: api/instructors
    [HttpPost]
    public async Task<IActionResult> Create(InstructorRequestDto dto)
    {
        var departmentExists = await _db.Departments
            .AnyAsync(d => d.DepartmentId == dto.DepartmentId);

        if (!departmentExists)
            return BadRequest(new { message = "Invalid department ID." });

        var emailExists = await _db.Instructors
            .AnyAsync(i => i.Email == dto.Email);

        if (emailExists)
            return Conflict(new { message = "Email already exists." });

        var instructor = new Instructor
        {
            InstructorName = dto.InstructorName,
            Email = dto.Email,
            Phone = dto.Phone,
            DepartmentId = dto.DepartmentId
        };

        _db.Instructors.Add(instructor);
        await _db.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = instructor.InstructorId },
            new
            {
                instructor.InstructorId,
                instructor.InstructorName,
                instructor.Email,
                instructor.Phone,
                instructor.DepartmentId
            });
    }

    // PUT: api/instructors/1
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id, InstructorRequestDto dto)
    {
        var instructor = await _db.Instructors.FindAsync(id);

        if (instructor == null)
            return NotFound(new { message = "Instructor not found." });

        var departmentExists = await _db.Departments
            .AnyAsync(d => d.DepartmentId == dto.DepartmentId);

        if (!departmentExists)
            return BadRequest(new { message = "Invalid department ID." });

        var emailExists = await _db.Instructors.AnyAsync(i =>
            i.Email == dto.Email &&
            i.InstructorId != id);

        if (emailExists)
            return Conflict(new { message = "Email already exists." });

        instructor.InstructorName = dto.InstructorName;
        instructor.Email = dto.Email;
        instructor.Phone = dto.Phone;
        instructor.DepartmentId = dto.DepartmentId;

        await _db.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/instructors/1
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var instructor = await _db.Instructors.FindAsync(id);

        if (instructor == null)
            return NotFound(new { message = "Instructor not found." });

        var hasCourses = await _db.Courses
            .AnyAsync(c => c.InstructorId == id);

        if (hasCourses)
        {
            return Conflict(new
            {
                message = "Cannot delete an instructor assigned to courses."
            });
        }

        _db.Instructors.Remove(instructor);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
