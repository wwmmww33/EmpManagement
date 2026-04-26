using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Notification;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Notification;

public class NotificationService : BaseService, INotificationService
{
    public async Task<ApiResponse<List<NotificationModel>>> GetByUserAsync(int userId)
    {
        const string sql = """
            SELECT n.NId AS NotifId, NULL AS EmpId, nd.UserId,
                   n.Title, n.TitleAR, NULL AS Body, NULL AS BodyAR,
                   n.NotificationType AS NotifType,
                   ISNULL(nd.IsRead, n.IsRead) AS IsRead,
                   n.CreatedDate, nd.ReadDate
            FROM Notification n
            LEFT JOIN NotificationDetail nd ON nd.NId = n.NId AND nd.UserId = @UserId
            WHERE n.IsDeleted = 0
            ORDER BY n.NId DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@UserId", userId)]);
        return ApiResponse<List<NotificationModel>>.Ok(DataConverter.ToList<NotificationModel>(table));
    }

    public async Task<ApiResponse<int>> GetUnreadCountAsync(int userId)
    {
        const string sql = """
            SELECT COUNT(*) FROM Notification n
            LEFT JOIN NotificationDetail nd ON nd.NId = n.NId AND nd.UserId = @UserId
            WHERE n.IsDeleted = 0
              AND ISNULL(nd.IsRead, n.IsRead) = 0
            """;
        var count = await ExecuteScalarAsync(sql, [Param("@UserId", userId)]);
        return ApiResponse<int>.Ok(Convert.ToInt32(count));
    }

    public async Task<ApiResponse> MarkAsReadAsync(int notifId, int userId)
    {
        // Upsert into NotificationDetail
        const string sql = """
            IF EXISTS (SELECT 1 FROM NotificationDetail WHERE NId = @NId AND UserId = @UserId)
                UPDATE NotificationDetail SET IsRead = 1, ReadDate = GETDATE()
                WHERE NId = @NId AND UserId = @UserId
            ELSE
                INSERT INTO NotificationDetail (NId, UserId, IsRead, ReadDate, CreatedDate)
                VALUES (@NId, @UserId, 1, GETDATE(), GETDATE())
            """;
        await ExecuteNonQueryAsync(sql, [Param("@NId", notifId), Param("@UserId", userId)]);
        return ApiResponse.Ok("Notification marked as read.");
    }
}
