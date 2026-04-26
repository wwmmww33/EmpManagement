namespace EmpManagement.Common;

public static class APISettings
{
    public static string ConnectionString { get; private set; } = string.Empty;

    public static void Initialize(string connectionString)
    {
        if (string.IsNullOrWhiteSpace(connectionString))
            throw new InvalidOperationException("Connection string 'EmpManagementDB' not found.");

        ConnectionString = connectionString;
    }
}
