
using System.ComponentModel.DataAnnotations;

namespace StudentManagement.API.DTOs.Courses;

public class CourseRequestDto
{
    [Required]
    [MaxLength(100)]
    public string CourseName { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string CourseCode { get; set; } = string.Empty;

    [Range(1, 6)]
    public int CreditHours { get; set; }

    [Range(1, int.MaxValue)]
    public int DepartmentId { get; set; }

    [Range(1, int.MaxValue)]
    public int InstructorId { get; set; }
}
