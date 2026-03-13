using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartClassroom.Application.DTOs;
using SmartClassroom.Domain.Enums;
using SmartClassroom.Infrastructure.Data;
using System.Security.Claims;

namespace SmartClassroom.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public DashboardController(ApplicationDbContext context)
    {
        _context = context;
    }


    [HttpGet("teacher/{teacherId}")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> GetTeacherDashboard(int teacherId)
    {
        var classIds = await _context.Classes.Where(c => c.TeacherId == teacherId).Select(c => c.Id).ToListAsync();
        
        var stats = new TeacherDashboardDto
        {
            TotalStudents = await _context.ClassStudents.Where(cs => classIds.Contains(cs.ClassId)).Select(cs => cs.StudentId).Distinct().CountAsync(),
            PendingAssignments = await _context.Assignments.CountAsync(a => classIds.Contains(a.ClassId) && a.DueDate > DateTime.UtcNow)
        };
        return Ok(stats);
    }

    [HttpGet("student/{studentId}")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetStudentDashboard(int studentId)
    {
        var classIds = await _context.ClassStudents.Where(cs => cs.StudentId == studentId).Select(cs => cs.ClassId).ToListAsync();
        
        var stats = new StudentDashboardDto
        {
            UpcomingAssignments = await _context.Assignments.CountAsync(a => classIds.Contains(a.ClassId) && a.DueDate > DateTime.UtcNow),
            RecentAnnouncements = await _context.Announcements.CountAsync(a => classIds.Contains(a.ClassId) && a.CreatedAt > DateTime.UtcNow.AddDays(-7))
        };

        var totalClasses = await _context.Attendances.CountAsync(a => a.StudentId == studentId);
        if (totalClasses > 0)
        {
            var present = await _context.Attendances.CountAsync(a => a.StudentId == studentId && a.Status == AttendanceStatus.Present);
            stats.AttendancePercentage = Math.Round((double)present / totalClasses * 100, 2);
        }
        else
        {
            stats.AttendancePercentage = 100;
        }

        return Ok(stats);
    }
}
