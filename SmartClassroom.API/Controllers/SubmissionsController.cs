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
public class SubmissionsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SubmissionsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> CreateSubmission([FromBody] CreateSubmissionDto dto)
    {
        var existing = await _context.Submissions
            .FirstOrDefaultAsync(s => s.AssignmentId == dto.AssignmentId && s.StudentId == dto.StudentId);
            
        if (existing != null)
        {
            existing.FileUrl = dto.FileUrl;
            existing.TextContent = dto.TextContent;
            existing.SubmittedAt = DateTime.UtcNow;
            _context.Submissions.Update(existing);
        }
        else
        {
            var submission = new Submission
            {
                AssignmentId = dto.AssignmentId,
                StudentId = dto.StudentId,
                FileUrl = dto.FileUrl,
                TextContent = dto.TextContent,
                SubmittedAt = DateTime.UtcNow
            };
            _context.Submissions.Add(submission);
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = "Submission handled successfully" });
    }

    [HttpGet("assignment/{assignmentId}")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> GetSubmissions(int assignmentId)
    {
        var submissions = await _context.Submissions
            .Include(s => s.Student)
            .Where(s => s.AssignmentId == assignmentId)
            .Select(s => new SubmissionResponseDto
            {
                Id = s.Id,
                AssignmentId = s.AssignmentId,
                StudentId = s.StudentId,
                StudentName = s.Student != null ? s.Student.Name : "Unknown Student",
                FileUrl = s.FileUrl,
                TextContent = s.TextContent,
                SubmittedAt = s.SubmittedAt,
                Grade = s.Grade
            }).ToListAsync();

        return Ok(submissions);
    }

    [HttpGet("student/{studentId}")]
    public async Task<IActionResult> GetStudentSubmissions(int studentId)
    {
        var submissions = await _context.Submissions
            .Include(s => s.Student)
            .Where(s => s.StudentId == studentId)
            .Select(s => new SubmissionResponseDto
            {
                Id = s.Id,
                AssignmentId = s.AssignmentId,
                StudentId = s.StudentId,
                StudentName = s.Student.Name,
                FileUrl = s.FileUrl,
                TextContent = s.TextContent,
                SubmittedAt = s.SubmittedAt,
                Grade = s.Grade
            }).ToListAsync();

        return Ok(submissions);
    }

    [HttpGet("student/{studentId}/assignment/{assignmentId}")]
    public async Task<IActionResult> GetStudentSubmissionForAssignment(int studentId, int assignmentId)
    {
        var submission = await _context.Submissions
            .FirstOrDefaultAsync(s => s.StudentId == studentId && s.AssignmentId == assignmentId);

        if (submission == null) return NotFound();

        var dto = new SubmissionResponseDto
        {
            Id = submission.Id,
            AssignmentId = submission.AssignmentId,
            StudentId = submission.StudentId,
            FileUrl = submission.FileUrl,
            TextContent = submission.TextContent,
            SubmittedAt = submission.SubmittedAt,
            Grade = submission.Grade
        };

        return Ok(dto);
    }

    [HttpPut("{id}/grade")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> GradeSubmission(int id, [FromBody] GradeSubmissionDto dto)
    {
        var submission = await _context.Submissions.FindAsync(id);
        if (submission == null) return NotFound("Submission not found");

        submission.Grade = dto.Grade;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Grade updated successfully" });
    }
}
