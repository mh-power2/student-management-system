
using System.ComponentModel.DataAnnotations;

namespace StudentManagement.API.DTOs.Departments;

public class DepartmentRequestDto
{
    [Required]
    [MaxLength(100)]
    public string DepartmentName { get; set; } = string.Empty;

    public string? Location { get; set; }
}
