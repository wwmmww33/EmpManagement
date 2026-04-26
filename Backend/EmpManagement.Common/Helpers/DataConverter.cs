using System.Data;
using System.Reflection;

namespace EmpManagement.Common.Helpers;

public static class DataConverter
{
    public static T? ToObject<T>(DataRow row) where T : new()
    {
        if (row == null) return default;

        var obj = new T();
        var properties = typeof(T).GetProperties(BindingFlags.Public | BindingFlags.Instance);

        foreach (var prop in properties)
        {
            if (!row.Table.Columns.Contains(prop.Name)) continue;

            var value = row[prop.Name];
            if (value == DBNull.Value) continue;

            var targetType = Nullable.GetUnderlyingType(prop.PropertyType) ?? prop.PropertyType;
            prop.SetValue(obj, Convert.ChangeType(value, targetType));
        }

        return obj;
    }

    public static List<T> ToList<T>(DataTable table) where T : new()
    {
        var list = new List<T>(table.Rows.Count);
        foreach (DataRow row in table.Rows)
        {
            var item = ToObject<T>(row);
            if (item != null) list.Add(item);
        }
        return list;
    }

    public static T? ToSingleObject<T>(DataTable table) where T : new()
    {
        if (table.Rows.Count == 0) return default;
        return ToObject<T>(table.Rows[0]);
    }
}
