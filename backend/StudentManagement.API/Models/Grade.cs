using System;
using System.Collections.Generic;

namespace StudentManagement.API.Models;

public partial class Grade
{
    public int GradeId { get; set; }

    public int EnrollmentId { get; set; }

    public decimal TotalGrade { get; set; }

    public string? LetterGrade { get; set; }

    public virtual Enrollment Enrollment { get; set; } = null!;
}
