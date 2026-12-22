using System;
using System.Net.Http;
using System.Security.Cryptography;
using System.Text;
using System.Web.Script.Serialization;
using AHTech.Application;

namespace AHTech.Infrastructure
{
    /// <summary>Gọi payOS. Tiền đi thẳng vào tài khoản MB đã liên kết, payOS chỉ báo tiền đã về chưa.</summary>
    public class PayOsGateway : IPaymentGateway
    {
        private static readonly HttpClient Http = new HttpClient { Timeout = TimeSpan.FromSeconds(10) };

        private readonly string _baseUrl, _clientId, _apiKey, _checksumKey;

        public PayOsGateway(string baseUrl, string clientId, string apiKey, string checksumKey)
        {
            _baseUrl = baseUrl; _clientId = clientId; _apiKey = apiKey; _checksumKey = checksumKey;
        }

        public string CreateLink(long code, decimal amount, string description, string returnUrl)
        {
            var money = (long)amount;
            // payOS tính lại chữ ký từ đúng chuỗi này. Ai không có Checksum Key thì không sửa được số tiền
            var signed = "amount=" + money + "&cancelUrl=" + returnUrl + "&description=" + description
                + "&orderCode=" + code + "&returnUrl=" + returnUrl;
            // Không gửi tên, số điện thoại, địa chỉ khách
            var data = Send(HttpMethod.Post, "", new
            {
                orderCode = code, amount = money, description, cancelUrl = returnUrl, returnUrl,
                signature = Sign(signed)
            });
            if (string.IsNullOrEmpty(data.CheckoutUrl)) throw new PaymentUnavailableException("payOS không trả về link.");
            return data.CheckoutUrl;
        }

        public PaymentState Get(long code)
        {
            var data = Send(HttpMethod.Get, "/" + code, null);
            return new PaymentState { Status = data.Status, Received = data.AmountPaid };
        }

        public void Cancel(long code)
        {
            Send(HttpMethod.Post, "/" + code + "/cancel", new { cancellationReason = "Khach huy don" });
        }

        private string Sign(string text)
        {
            using (var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(_checksumKey)))
                return BitConverter.ToString(hmac.ComputeHash(Encoding.UTF8.GetBytes(text)))
                    .Replace("-", "").ToLowerInvariant();
        }

        private PayOsData Send(HttpMethod method, string path, object body)
        {
            if (string.IsNullOrWhiteSpace(_clientId) || string.IsNullOrWhiteSpace(_apiKey)
                || string.IsNullOrWhiteSpace(_checksumKey))
                throw new PaymentUnavailableException("Chưa đủ ba key AHTECH_PAYOS_CLIENT_ID, _API_KEY, _CHECKSUM_KEY.");
            try
            {
                var json = new JavaScriptSerializer();
                using (var request = new HttpRequestMessage(method, _baseUrl + "/v2/payment-requests" + path))
                {
                    request.Headers.Add("x-client-id", _clientId);
                    request.Headers.Add("x-api-key", _apiKey);
                    if (body != null)
                        request.Content = new StringContent(json.Serialize(body), Encoding.UTF8, "application/json");
                    using (var response = Http.SendAsync(request).GetAwaiter().GetResult())
                    {
                        var text = response.Content.ReadAsStringAsync().GetAwaiter().GetResult();
                        var reply = response.IsSuccessStatusCode ? json.Deserialize<PayOsReply>(text) : null;
                        // payOS báo lỗi nghiệp vụ bằng HTTP 200 kèm code khác "00"
                        if (reply == null || reply.Code != "00" || reply.Data == null)
                            throw new PaymentUnavailableException("payOS trả lỗi " + (int)response.StatusCode + ": " + text);
                        return reply.Data;
                    }
                }
            }
            catch (PaymentUnavailableException) { throw; }
            catch (Exception ex)
            {
                // Mất mạng, quá thời gian chờ hoặc dữ liệu trả về lạ
                throw new PaymentUnavailableException("Không gọi được payOS.", ex);
            }
        }

        // Chỉ khai báo phần cần đọc trong JSON payOS trả về
        public class PayOsReply { public string Code { get; set; } public PayOsData Data { get; set; } }
        public class PayOsData
        {
            public string Status { get; set; }
            public long AmountPaid { get; set; }
            public string CheckoutUrl { get; set; }
        }
    }
}
