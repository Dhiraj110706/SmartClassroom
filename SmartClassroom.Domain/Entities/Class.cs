using System.Collections.Generic;

namespace SmartClassroom.Domain.Entities;

public class Class
{
    public int Id { get; set; }
    public string ClassName { get; set; } = string.Empty;
    
    public int TeacherId { get; set; }
    public User Teacher { get; set; } = null!;

    public ICollection<ClassStudent> Students { get; set; } = new List<ClassStudent>();
    public ICollection<Assignment> Assignments { get; set; } = new List<Assignment>();
    public ICollection<Attendance> Attendances { get; set; } = new List<Attendance>();
    public ICollection<Announcement> Announcements { get; set; } = new List<Announcement>();
}
