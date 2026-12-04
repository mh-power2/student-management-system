
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentManagement.API.Data;
using StudentManagement.API.DTOs.Attendance;
using StudentManagement.API.Models;

namespace StudentManagement.API.Controllers;

[ApiController]
[Route("api/attendance")]
public class AttendanceController : ControllerBase
{
    private readonly StudentManagementContext _db;

    public AttendanceController(StudentManagementContext db)
    {
        _db = db;
    }

    // GET: api/attendance
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var records = await _db.Attendances
            .Select(a => new
            {
                a.AttendanceId,
                a.EnrollmentId,
                StudentName = a.Enrollment.Student.FirstName + " " +
                              a.Enrollment.Student.LastName,
                CourseName = a.Enrollment.Course.CourseName,
                a.AttendanceDate,
                a.Status
            })
            .ToListAsync();

        return Ok(records);
    }

    // GET: api/attendance/1
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var record = await _db.Attendances
            .Where(a => a.AttendanceId == id)
            .Select(a => new
            {
                a.AttendanceId,
                a.EnrollmentId,
                StudentName = a.Enrollment.Student.FirstName + " " +
                              a.Enrollment.Student.LastName,
                CourseName = a.Enrollment.Course.CourseName,
                a.AttendanceDate,
                a.Status
            })
            .FirstOrDefaultAsync();

        if (record == null)
            return NotFound(new
            {
                message = "Attendance record not found."
            });

        return Ok(record);
    }

    // POST: api/attendance
    [HttpPost]
    public async Task<IActionResult> Create(AttendanceRequestDto dto)
    {
        var enrollmentExists = await _db.Enrollments
            .AnyAsync(e => e.EnrollmentId == dto.EnrollmentId);

        if (!enrollmentExists)
            return BadRequest(new
            {
                message = "Invalid enrollment ID."
            });

        var duplicate = await _db.Attendances.AnyAsync(a =>
            a.EnrollmentId == dto.EnrollmentId &&
            a.AttendanceDate == dto.AttendanceDate!.Value);

        if (duplicate)
            return Conflict(new
            {
                message = "Attendance already exists for this enrollment and date."
            });

        var attendance = new Attendance
        {
            EnrollmentId = dto.EnrollmentId,
            AttendanceDate = dto.AttendanceDate!.Value,
            Status = dto.Status
        };

        _db.Attendances.Add(attendance);
        await _db.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = attendance.AttendanceId },
            new
            {
                attendance.AttendanceId,
                attendance.EnrollmentId,
                attendance.AttendanceDate,
                attendance.Status
            });
    }

    // PUT: api/attendance/1
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id, AttendanceRequestDto dto)
    {
        var attendance = await _db.Attendances.FindAsync(id);

        if (attendance == null)
            return NotFound(new
            {
                message = "Attendance record not found."
            });

        var enrollmentExists = await _db.Enrollments
            .AnyAsync(e => e.EnrollmentId == dto.EnrollmentId);

        if (!enrollmentExists)
            return BadRequest(new
            {
                message = "Invalid enrollment ID."
            });

        var duplicate = await _db.Attendances.AnyAsync(a =>
            a.EnrollmentId == dto.EnrollmentId &&
            a.AttendanceDate == dto.AttendanceDate!.Value &&
            a.AttendanceId != id);

        if (duplicate)
            return Conflict(new
            {
                message = "Attendance already exists for this enrollment and date."
            });

        attendance.EnrollmentId = dto.EnrollmentId;
        attendance.AttendanceDate = dto.AttendanceDate!.Value;
        attendance.Status = dto.Status;

        await _db.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/attendance/1
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var attendance = await _db.Attendances.FindAsync(id);

        if (attendance == null)
            return NotFound(new
            {
                message = "Attendance record not found."
            });

        _db.Attendances.Remove(attendance);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
