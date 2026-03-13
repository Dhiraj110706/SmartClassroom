using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartClassroom.Application.DTOs;
using SmartClassroom.Domain.Entities;
using SmartClassroom.Infrastructure.Data;

namespace SmartClassroom.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class ClassesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ClassesController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> CreateClass([FromBody] CreateClassDto dto)
    {
        var newClass = new Class
        {
            ClassName = dto.ClassName,
            TeacherId = dto.TeacherId
        };

        _context.Classes.Add(newClass);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetClass), new { id = newClass.Id }, newClass);
    }

    [HttpGet]
    public async Task<IActionResult> GetClasses()
    {
        var classes = await _context.Classes
            .Include(c => c.Teacher)
            .Select(c => new ClassResponseDto
            {
                Id = c.Id,
                ClassName = c.ClassName,
                TeacherId = c.TeacherId,
                TeacherName = c.Teacher.Name
            }).ToListAsync();

        return Ok(classes);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetClass(int id)
    {
        var classEntity = await _context.Classes
            .Include(c => c.Teacher)
            .Include(c => c.Students)
                .ThenInclude(cs => cs.Student)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (classEntity == null) return NotFound();

        var dto = new ClassResponseDto
        {
            Id = classEntity.Id,
            ClassName = classEntity.ClassName,
            TeacherId = classEntity.TeacherId,
            TeacherName = classEntity.Teacher.Name,
            Students = classEntity.Students.Select(cs => new UserDto
            {
                Id = cs.Student.Id,
                Name = cs.Student.Name,
                Email = cs.Student.Email,
                Role = cs.Student.Role.ToString()
            }).ToList()
        };

        return Ok(dto);
    }

    [HttpPost("{id}/students")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> AddStudentToClass(int id, [FromBody] AddStudentToClassDto dto)
    {
        var classEntity = await _context.Classes.FindAsync(id);
        if (classEntity == null) return NotFound("Class not found");

        var student = await _context.Users.FindAsync(dto.StudentId);
        if (student == null) return NotFound("Student not found");

        if (await _context.ClassStudents.AnyAsync(cs => cs.ClassId == id && cs.StudentId == dto.StudentId))
            return BadRequest("Student is already in this class");

        var classStudent = new ClassStudent
        {
            ClassId = id,
            StudentId = dto.StudentId
        };

        _context.ClassStudents.Add(classStudent);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Student added to class successfully" });
    }

    [HttpGet("student/{studentId}")]
    public async Task<IActionResult> GetClassesByStudent(int studentId)
    {
        var classes = await _context.ClassStudents
            .Where(cs => cs.StudentId == studentId)
            .Include(cs => cs.Class)
                .ThenInclude(c => c.Teacher)
            .Select(cs => new ClassResponseDto
            {
                Id = cs.Class.Id,
                ClassName = cs.Class.ClassName,
                TeacherId = cs.Class.TeacherId,
                TeacherName = cs.Class.Teacher.Name
            }).ToListAsync();

        return Ok(classes);
    }
}
