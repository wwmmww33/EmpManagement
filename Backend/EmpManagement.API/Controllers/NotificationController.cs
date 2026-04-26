using EmpManagement.Services.Notification;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationController : ControllerBase
{
    private readonly INotificationService _service;
    public NotificationController(INotificationService service) => _service = service;

    [HttpGet("{userId:int}")]
    public async Task<IActionResult> GetByUser(int userId)
        => Ok(await _service.GetByUserAsync(userId));

    [HttpGet("{userId:int}/unread-count")]
    public async Task<IActionResult> GetUnreadCount(int userId)
        => Ok(await _service.GetUnreadCountAsync(userId));

    [HttpPut("{notifId:int}/mark-read")]
    public async Task<IActionResult> MarkAsRead(int notifId, [FromQuery] int userId)
        => Ok(await _service.MarkAsReadAsync(notifId, userId));
}
