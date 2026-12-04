
using System.ComponentModel.DataAnnotations;

namespace StudentManagement.API.DTOs.Enrollments;

public class EnrollmentRequestDto
{
    [Range(1, int.MaxValue)]
    public int StudentId { get; set; }

    [Range(1, int.MaxValue)]
    public int CourseId { get; set; }

    public DateOnly? EnrollmentDate { get; set; }
}
