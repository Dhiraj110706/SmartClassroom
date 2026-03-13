using System;
using System.Collections.Generic;
using SmartClassroom.Domain.Enums;

namespace SmartClassroom.Domain.Entities;

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public Role Role { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Class> TaughtClasses { get; set; } = new List<Class>();
    public ICollection<ClassStudent> EnrolledClasses { get; set; } = new List<ClassStudent>();
}
