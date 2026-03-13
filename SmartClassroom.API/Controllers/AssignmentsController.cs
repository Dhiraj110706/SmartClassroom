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
public class AssignmentsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AssignmentsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> CreateAssignment([FromBody] CreateAssignmentDto dto)
    {
        var assignment = new Assignment
        {
            Title = dto.Title,
            Description = dto.Description,
            DueDate = dto.DueDate,
            ClassId = dto.ClassId,
            CreatedByTeacherId = dto.CreatedByTeacherId
        };

        _context.Assignments.Add(assignment);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAssignmentsByClass), new { classId = dto.ClassId }, assignment);
    }

    [HttpGet("class/{classId}")]
    public async Task<IActionResult> GetAssignmentsByClass(int classId)
    {
        var assignments = await _context.Assignments
            .Where(a => a.ClassId == classId)
            .Select(a => new AssignmentResponseDto
            {
                Id = a.Id,
                Title = a.Title,
                Description = a.Description,
                DueDate = a.DueDate,
                ClassId = a.ClassId,
                CreatedByTeacherId = a.CreatedByTeacherId
            }).ToListAsync();

        return Ok(assignments);
    }
}
