using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Web.Script.Serialization;
using AHTech.Application;

namespace AHTech.Infrastructure
{
    /// <summary>Gọi Gemini của Google qua API generateContent.</summary>
    public class GeminiChatModel : IChatModel
    {
        // Dùng chung một HttpClient cho cả ứng dụng, tạo mới mỗi lần sẽ tốn kết nối
        private static readonly HttpClient Http = new HttpClient { Timeout = TimeSpan.FromSeconds(20) };

        private readonly string _apiKey;
        private readonly string _model;

        public GeminiChatModel(string apiKey, string model)
        {
            _apiKey = apiKey;
            _model = model;
        }

        public string Ask(string instruction, List<ChatMessage> messages)
        {
            if (string.IsNullOrWhiteSpace(_apiKey) || string.IsNullOrWhiteSpace(_model))
            {
                Trace.TraceWarning("Chưa có key AHTECH_LLM_KEY hoặc tên model Gemini.");
                return null;
            }

            var body = new
            {
                system_instruction = new { parts = new[] { new { text = instruction } } },
                // Gemini gọi tin của trợ lý là "model"
                contents = messages.Select(m => new
                {
                    role = m.Role == "user" ? "user" : "model",
                    parts = new[] { new { text = m.Text } }
                }).ToList(),
                generationConfig = new { temperature = 0.3 }
            };

            try
            {
                var json = new JavaScriptSerializer();
                var request = new HttpRequestMessage(HttpMethod.Post,
                    "https://generativelanguage.googleapis.com/v1beta/models/" + Uri.EscapeDataString(_model) + ":generateContent")
                {
                    Content = new StringContent(json.Serialize(body), Encoding.UTF8, "application/json")
                };
                // Key đi trong header, không nằm trên đường dẫn nên không bị ghi vào log
                request.Headers.Add("x-goog-api-key", _apiKey);

                // Web Forms chạy đồng bộ nên chờ kết quả tại đây
                using (var response = Http.SendAsync(request).GetAwaiter().GetResult())
                {
                    var text = response.Content.ReadAsStringAsync().GetAwaiter().GetResult();
                    if (!response.IsSuccessStatusCode)
                    {
                        // 429 là hết lượt miễn phí, 400 hoặc 403 thường là key hay tên model sai
                        Trace.TraceError("Gemini trả lỗi " + (int)response.StatusCode + ": " + text);
                        return null;
                    }
                    var result = json.Deserialize<GeminiResponse>(text);
                    var parts = result?.Candidates?.FirstOrDefault()?.Content?.Parts;
                    var answer = parts == null ? null : string.Concat(parts.Select(p => p.Text)).Trim();
                    return string.IsNullOrEmpty(answer) ? null : answer;
                }
            }
            catch (Exception ex)
            {
                // Mất mạng, quá thời gian chờ hoặc dữ liệu trả về lạ
                Trace.TraceError("Không gọi được Gemini: " + ex);
                return null;
            }
        }

        // Chỉ khai báo phần cần đọc trong JSON Gemini trả về
        public class GeminiResponse { public List<Candidate> Candidates { get; set; } }
        public class Candidate { public Content Content { get; set; } }
        public class Content { public List<Part> Parts { get; set; } }
        public class Part { public string Text { get; set; } }
    }
}
