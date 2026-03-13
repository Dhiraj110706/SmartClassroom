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
public class AnnouncementsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AnnouncementsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> CreateAnnouncement([FromBody] CreateAnnouncementDto dto)
    {
        var announcement = new Announcement
        {
            Title = dto.Title,
            Message = dto.Message,
            ClassId = dto.ClassId,
            CreatedByTeacherId = dto.CreatedByTeacherId
        };

        _context.Announcements.Add(announcement);
        await _context.SaveChangesAsync();

        return Ok(announcement);
    }

    [HttpGet("class/{classId}")]
    public async Task<IActionResult> GetAnnouncements(int classId)
    {
        var announcements = await _context.Announcements
            .Where(a => a.ClassId == classId)
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => new AnnouncementResponseDto
            {
                Id = a.Id,
                Title = a.Title,
                Message = a.Message,
                ClassId = a.ClassId,
                CreatedByTeacherId = a.CreatedByTeacherId,
                CreatedAt = a.CreatedAt
            }).ToListAsync();

        return Ok(announcements);
    }
}
