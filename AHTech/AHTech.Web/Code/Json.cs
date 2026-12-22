using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Web.Script.Serialization;

namespace AHTech.Web
{
    /// <summary>Đổi đối tượng C# thành JSON với tên kiểu camelCase cho React, ví dụ FullName thành fullName.</summary>
    public static class Json
    {
        public static string Write(object value)
        {
            return new JavaScriptSerializer { MaxJsonLength = int.MaxValue }.Serialize(ToPlain(value));
        }

        public static T Read<T>(string json)
        {
            return new JavaScriptSerializer().Deserialize<T>(json);
        }

        private static object ToPlain(object value)
        {
            if (value == null || value is string || value is decimal || value.GetType().IsPrimitive) return value;
            if (value is DateTime) return ((DateTime)value).ToString("yyyy-MM-ddTHH:mm:ss");
            if (value is Enum) return Convert.ToInt32(value);
            if (value is IEnumerable) return ((IEnumerable)value).Cast<object>().Select(ToPlain).ToList();

            var result = new Dictionary<string, object>();
            foreach (var p in value.GetType().GetProperties(BindingFlags.Public | BindingFlags.Instance))
                result[char.ToLowerInvariant(p.Name[0]) + p.Name.Substring(1)] = ToPlain(p.GetValue(value, null));
            return result;
        }
    }
}
