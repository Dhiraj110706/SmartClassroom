namespace SmartClassroom.Application.DTOs;

public class CreateClassDto
{
    public string ClassName { get; set; } = string.Empty;
    public int TeacherId { get; set; }
}

public class ClassResponseDto
{
    public int Id { get; set; }
    public string ClassName { get; set; } = string.Empty;
    public int TeacherId { get; set; }
    public string TeacherName { get; set; } = string.Empty;
    public List<UserDto> Students { get; set; } = new();
}

public class AddStudentToClassDto
{
    public int StudentId { get; set; }
}
