using System;

namespace SmartClassroom.Domain.Entities;

public class Announcement
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    
    public int ClassId { get; set; }
    public Class Class { get; set; } = null!;

    public int CreatedByTeacherId { get; set; }
    public User CreatedByTeacher { get; set; } = null!;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
