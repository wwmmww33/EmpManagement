namespace EmpManagement.Models.Notification;

public class NotificationModel
{
    public int NotifId { get; set; }
    public int? EmpId { get; set; }
    public int? UserId { get; set; }
    public string? Title { get; set; }
    public string? TitleAR { get; set; }
    public string? Body { get; set; }
    public string? BodyAR { get; set; }
    public string? NotifType { get; set; }
    public bool IsRead { get; set; }
    public DateTime? CreatedDate { get; set; }
    public DateTime? ReadDate { get; set; }
}

public class NotificationCountModel
{
    public int UnreadCount { get; set; }
}
