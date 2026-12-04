
using System.ComponentModel.DataAnnotations;

namespace StudentManagement.API.DTOs.Instructors;

public class InstructorRequestDto
{
    [Required]
    [MaxLength(100)]
    public string InstructorName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(120)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(20)]
    public string? Phone { get; set; }

    [Range(1, int.MaxValue)]
    public int DepartmentId { get; set; }
}
