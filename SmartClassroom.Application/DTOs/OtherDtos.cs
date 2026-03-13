using SmartClassroom.Domain.Enums;

namespace SmartClassroom.Application.DTOs;

public class MarkAttendanceDto
{
    public int ClassId { get; set; }
    public int StudentId { get; set; }
    public DateTime Date { get; set; }
    public AttendanceStatus Status { get; set; }
}

public class AttendanceResponseDto
{
    public int Id { get; set; }
    public int ClassId { get; set; }
    public int StudentId { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public AttendanceStatus Status { get; set; }
}

public class CreateAssignmentDto
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime DueDate { get; set; }
    public int ClassId { get; set; }
    public int CreatedByTeacherId { get; set; }
}

public class AssignmentResponseDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime DueDate { get; set; }
    public int ClassId { get; set; }
    public int CreatedByTeacherId { get; set; }
}

public class CreateSubmissionDto
{
    public int AssignmentId { get; set; }
    public int StudentId { get; set; }
    public string? FileUrl { get; set; }
    public string? TextContent { get; set; }
}

public class GradeSubmissionDto
{
    public string Grade { get; set; } = string.Empty;
}

public class SubmissionResponseDto
{
    public int Id { get; set; }
    public int AssignmentId { get; set; }
    public int StudentId { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public string? FileUrl { get; set; }
    public string? TextContent { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public string? Grade { get; set; }
}

public class CreateAnnouncementDto
{
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public int ClassId { get; set; }
    public int CreatedByTeacherId { get; set; }
}

public class AnnouncementResponseDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public int ClassId { get; set; }
    public int CreatedByTeacherId { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class DashboardStatsDto
{
    public int TotalTeachers { get; set; }
    public int TotalStudents { get; set; }
    public int TotalClasses { get; set; }
}

public class TeacherDashboardDto
{
    public int TotalStudents { get; set; }
    public int PendingAssignments { get; set; }
}

public class StudentDashboardDto
{
    public int UpcomingAssignments { get; set; }
    public int RecentAnnouncements { get; set; }
    public double AttendancePercentage { get; set; }
}
