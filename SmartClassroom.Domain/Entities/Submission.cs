using System;

namespace SmartClassroom.Domain.Entities;

public class Submission
{
    public int Id { get; set; }
    
    public int AssignmentId { get; set; }
    public Assignment Assignment { get; set; } = null!;

    public int StudentId { get; set; }
    public User Student { get; set; } = null!;

    public string? FileUrl { get; set; }
    public string? TextContent { get; set; }

    public DateTime? SubmittedAt { get; set; }
    public string? Grade { get; set; }
}
