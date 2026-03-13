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
public class AttendanceController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AttendanceController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost("mark")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> MarkAttendance([FromBody] MarkAttendanceDto dto)
    {
        // Check if attendance already marked
        var existing = await _context.Attendances
            .FirstOrDefaultAsync(a => a.ClassId == dto.ClassId && a.StudentId == dto.StudentId && a.Date.Date == dto.Date.Date);

        if (existing != null)
        {
            existing.Status = dto.Status;
            _context.Attendances.Update(existing);
        }
        else
        {
            var attendance = new Attendance
            {
                ClassId = dto.ClassId,
                StudentId = dto.StudentId,
                Date = dto.Date,
                Status = dto.Status
            };
            _context.Attendances.Add(attendance);
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = "Attendance marked successfully" });
    }

    [HttpGet("class/{classId}")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> GetClassAttendance(int classId, [FromQuery] DateTime? date)
    {
        var query = _context.Attendances.Include(a => a.Student).Where(a => a.ClassId == classId);
        
        if (date.HasValue)
        {
            query = query.Where(a => a.Date.Date == date.Value.Date);
        }

        var results = await query.Select(a => new AttendanceResponseDto
        {
            Id = a.Id,
            ClassId = a.ClassId,
            StudentId = a.StudentId,
            StudentName = a.Student.Name,
            Date = a.Date,
            Status = a.Status
        }).ToListAsync();

        return Ok(results);
    }

    [HttpGet("student/{studentId}")]
    [Authorize]
    public async Task<IActionResult> GetStudentAttendance(int studentId)
    {
        var results = await _context.Attendances
            .Include(a => a.Student)
            .Where(a => a.StudentId == studentId)
            .Select(a => new AttendanceResponseDto
            {
                Id = a.Id,
                ClassId = a.ClassId,
                StudentId = a.StudentId,
                StudentName = a.Student.Name,
                Date = a.Date,
                Status = a.Status
            }).ToListAsync();

        return Ok(results);
    }
}
