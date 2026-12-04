
using System.ComponentModel.DataAnnotations;

namespace StudentManagement.API.DTOs.Students;

public class StudentRequestDto
{
    [Required]
    [MaxLength(50)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string LastName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(120)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(20)]
    public string? Phone { get; set; }

    public DateOnly? DateOfBirth { get; set; }

    [MaxLength(15)]
    public string? Gender { get; set; }

    [MaxLength(200)]
    public string? Address { get; set; }

    [Range(1, int.MaxValue)]
    public int DepartmentId { get; set; }
}
