
using System.ComponentModel.DataAnnotations;

namespace StudentManagement.API.DTOs.Grades;

public class GradeRequestDto
{
    [Range(1, int.MaxValue)]
    public int EnrollmentId { get; set; }

    [Range(typeof(decimal), "0", "100")]
    public decimal TotalGrade { get; set; }

    [MaxLength(5)]
    public string? LetterGrade { get; set; }
}
