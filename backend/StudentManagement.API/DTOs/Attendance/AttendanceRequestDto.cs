
using System.ComponentModel.DataAnnotations;

namespace StudentManagement.API.DTOs.Attendance;

public class AttendanceRequestDto
{
    [Range(1, int.MaxValue)]
    public int EnrollmentId { get; set; }

    [Required]
    public DateOnly? AttendanceDate { get; set; }

    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = string.Empty;
}
