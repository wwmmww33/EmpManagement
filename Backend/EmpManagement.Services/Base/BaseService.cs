using System.Data;
using EmpManagement.Common;
using Microsoft.Data.SqlClient;

namespace EmpManagement.Services.Base;

public abstract class BaseService
{
    private string ConnectionString => APISettings.ConnectionString;

    protected async Task<DataTable> ExecuteQueryAsync(string sql, SqlParameter[]? parameters = null)
    {
        var table = new DataTable();
        await using var connection = new SqlConnection(ConnectionString);
        await using var command = new SqlCommand(sql, connection)
        {
            CommandType = CommandType.Text,
            CommandTimeout = 60
        };
        if (parameters?.Length > 0) command.Parameters.AddRange(parameters);
        await connection.OpenAsync();
        await using var reader = await command.ExecuteReaderAsync();
        table.Load(reader);
        return table;
    }

    protected async Task<DataSet> ExecuteMultiQueryAsync(string sql, SqlParameter[]? parameters = null)
    {
        var dataSet = new DataSet();
        await using var connection = new SqlConnection(ConnectionString);
        await using var command = new SqlCommand(sql, connection)
        {
            CommandType = CommandType.Text,
            CommandTimeout = 60
        };
        if (parameters?.Length > 0) command.Parameters.AddRange(parameters);
        await connection.OpenAsync();
        using var adapter = new SqlDataAdapter(command);
        adapter.Fill(dataSet);
        return dataSet;
    }

    protected async Task<int> ExecuteNonQueryAsync(string sql, SqlParameter[]? parameters = null)
    {
        await using var connection = new SqlConnection(ConnectionString);
        await using var command = new SqlCommand(sql, connection)
        {
            CommandType = CommandType.Text,
            CommandTimeout = 60
        };
        if (parameters?.Length > 0) command.Parameters.AddRange(parameters);
        await connection.OpenAsync();
        return await command.ExecuteNonQueryAsync();
    }

    protected async Task<object?> ExecuteScalarAsync(string sql, SqlParameter[]? parameters = null)
    {
        await using var connection = new SqlConnection(ConnectionString);
        await using var command = new SqlCommand(sql, connection)
        {
            CommandType = CommandType.Text,
            CommandTimeout = 60
        };
        if (parameters?.Length > 0) command.Parameters.AddRange(parameters);
        await connection.OpenAsync();
        return await command.ExecuteScalarAsync();
    }

    protected static SqlParameter Param(string name, object? value) =>
        new(name, value ?? DBNull.Value);
}
