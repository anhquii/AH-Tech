# AH! Tech

Website bán đồ công nghệ, làm cho bài tập lớn môn lập trình web ASP.NET Web Forms.

## Chức năng

**Khách hàng**
- Xem, tìm và lọc sản phẩm theo hãng, theo giá
- Giỏ hàng, đặt hàng, theo dõi đơn, hủy đơn khi còn chờ xác nhận và chưa trả tiền
- Chuyển khoản bằng mã QR qua payOS, quá 3 phút chưa trả thì đơn tự hủy
- Hỏi trợ lý chat (Gemini) về sản phẩm và công nghệ

**Quản trị**
- Tổng quan doanh thu và việc đang chờ
- Quản lý sản phẩm, đơn hàng, kho và phiếu nhập, khách hàng
- Phân quyền theo menu, menu đọc từ cơ sở dữ liệu

Việc giao hàng trong bài là giả lập.

## Công nghệ

- ASP.NET Web Forms, .NET Framework 4.8
- SQL Server, LINQ to SQL
- React, đóng gói bằng Vite

## Cấu trúc

Các thư mục nằm trong `AHTech/`.

| Thư mục | Việc của nó |
|---|---|
| `AHTech.Domain` | Luật bán hàng |
| `AHTech.Application` | Các bước của một việc, như đặt hàng |
| `AHTech.Infrastructure` | Làm việc với SQL Server, Gemini, payOS |
| `AHTech.Web` | Trang, API, Session |
| `AHTech.Client` | Mã nguồn React |
| `Database` | File SQL và bài kiểm tra tự động |

## Chạy trên máy

Cần Visual Studio có phần phát triển web ASP.NET, và SQL Server Express tên `.\SQLEXPRESS`.

1. Mở PowerShell tại thư mục `AHTech` rồi tạo cơ sở dữ liệu. **Lệnh này xóa dữ liệu cũ trong database `AHTech` nếu đã có.**

   ```powershell
   Get-ChildItem Database\0*.sql | Sort-Object Name | ForEach-Object { sqlcmd -S .\SQLEXPRESS -E -C -b -f 65001 -i $_.FullName }
   ```

2. Mở `AHTech.slnx` bằng Visual Studio, đặt `AHTech.Web` làm Startup Project.
3. Nhấn **Ctrl + F5**. Tài khoản dùng thử ở `AHTech/Database/TAI_KHOAN_DEMO.md`.

Chỉ chạy web thì không cần Node.js. Khi sửa React thì vào `AHTech.Client`, chạy `npm install` rồi `npm run build`.

### Trợ lý và chuyển khoản

Hai phần này cần key riêng, đặt bằng biến môi trường. Không ghi key vào file.

| Biến | Dùng cho |
|---|---|
| `AHTECH_LLM_KEY` | Trợ lý Gemini |
| `AHTECH_PAYOS_CLIENT_ID` | payOS |
| `AHTECH_PAYOS_API_KEY` | payOS |
| `AHTECH_PAYOS_CHECKSUM_KEY` | payOS |
