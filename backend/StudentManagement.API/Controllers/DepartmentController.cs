
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentManagement.API.Data;
using StudentManagement.API.DTOs.Departments;
using StudentManagement.API.Models;

namespace StudentManagement.API.Controllers;

[ApiController]
[Route("api/departments")]
public class DepartmentController : ControllerBase
{
    private readonly StudentManagementContext _db;

    public DepartmentController(StudentManagementContext db)
    {
        _db = db;
    }

    // GET: api/departments
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var departments = await _db.Departments
            .Select(d => new
            {
                d.DepartmentId,
                d.DepartmentName,
                d.Location
            })
            .ToListAsync();

        return Ok(departments);
    }

    // GET: api/departments/1
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var department = await _db.Departments
            .Where(d => d.DepartmentId == id)
            .Select(d => new
            {
                d.DepartmentId,
                d.DepartmentName,
                d.Location
            })
            .FirstOrDefaultAsync();

        if (department == null)
            return NotFound(new { message = "Department not found." });

        return Ok(department);
    }

    // POST: api/departments
    [HttpPost]
    public async Task<IActionResult> Create(DepartmentRequestDto dto)
    {
        var exists = await _db.Departments
            .AnyAsync(d => d.DepartmentName == dto.DepartmentName);

        if (exists)
            return Conflict(new { message = "Department already exists." });

        var department = new Department
        {
            DepartmentName = dto.DepartmentName,
            Location = dto.Location
        };

        _db.Departments.Add(department);
        await _db.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = department.DepartmentId },
            new
            {
                department.DepartmentId,
                department.DepartmentName,
                department.Location
            });
    }

    // PUT: api/departments/1
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id, DepartmentRequestDto dto)
    {
        var department = await _db.Departments.FindAsync(id);

        if (department == null)
            return NotFound(new { message = "Department not found." });

        var exists = await _db.Departments.AnyAsync(d =>
            d.DepartmentName == dto.DepartmentName &&
            d.DepartmentId != id);

        if (exists)
            return Conflict(new { message = "Department already exists." });

        department.DepartmentName = dto.DepartmentName;
        department.Location = dto.Location;

        await _db.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/departments/1
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var department = await _db.Departments.FindAsync(id);

        if (department == null)
            return NotFound(new { message = "Department not found." });

        var hasStudents = await _db.Students
            .AnyAsync(s => s.DepartmentId == id);

        var hasInstructors = await _db.Instructors
            .AnyAsync(i => i.DepartmentId == id);

        var hasCourses = await _db.Courses
            .AnyAsync(c => c.DepartmentId == id);

        if (hasStudents || hasInstructors || hasCourses)
        {
            return Conflict(new
            {
                message = "Cannot delete a department that has students, instructors, or courses."
            });
        }

        _db.Departments.Remove(department);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
