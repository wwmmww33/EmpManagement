using EmpManagement.Common;
using EmpManagement.Models.Notification;

namespace EmpManagement.Services.Notification;

public interface INotificationService
{
    Task<ApiResponse<List<NotificationModel>>> GetByUserAsync(int userId);
    Task<ApiResponse<int>> GetUnreadCountAsync(int userId);
    Task<ApiResponse> MarkAsReadAsync(int notifId, int userId);
}
