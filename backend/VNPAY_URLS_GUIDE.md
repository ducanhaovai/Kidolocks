# Hướng Dẫn URL VNPay cho Testing

## Tổng Quan

Hệ thống đã tích hợp đầy đủ 2 loại URL callback từ VNPay:
1. **Return URL**: URL mà VNPay redirect người dùng về sau khi thanh toán
2. **IPN URL**: URL mà VNPay gọi ngầm (server-to-server) để xác nhận giao dịch

## Return URL

**Mục đích**: VNPay sẽ redirect người dùng về URL này sau khi hoàn tất thanh toán (thành công hoặc thất bại).

**Endpoint**: `/api/payment/vnpay-return`

**Môi trường Local (Development)**:
```
http://localhost:7000/api/payment/vnpay-return
```

**Môi trường Production**:
```
https://kidolock.com/api_kidolocks/api/payment/vnpay-return
```

**Cách hoạt động**:
1. User thanh toán trên VNPay
2. VNPay redirect user về Return URL với các tham số trong query string
3. Backend xử lý kết quả, cập nhật database
4. Backend redirect user về frontend để hiển thị kết quả

**Cấu hình**:
- Biến môi trường: `VNP_RETURN_URL`
- File: `.env` hoặc `env.example`

## IPN URL (Instant Payment Notification)

**Mục đích**: VNPay sẽ gọi ngầm URL này (server-to-server) để thông báo kết quả thanh toán. Đây là phương thức đảm bảo an toàn hơn vì không phụ thuộc vào việc user có quay lại trang hay không.

**Endpoint**: `/api/payment/vnpay-ipn`

**Môi trường Local (Development)**:
```
http://localhost:7000/api/payment/vnpay-ipn
```

**Môi trường Production**:
```
https://kidolock.com/api_kidolocks/api/payment/vnpay-ipn
```

**Cách hoạt động**:
1. User thanh toán trên VNPay
2. VNPay gọi ngầm IPN URL với các tham số trong query string
3. Backend xác thực chữ ký, cập nhật database
4. Backend trả về JSON response cho VNPay: `{RspCode: '00', Message: 'success'}`

**Lưu ý quan trọng**:
- IPN URL phải **public accessible** (VNPay server cần truy cập được)
- Với local development, bạn cần sử dụng **ngrok** hoặc công cụ tương tự để expose local server
- IPN URL không redirect user, chỉ trả về JSON response

**Cấu hình**:
- Biến môi trường: `VNP_IPN_URL` (không bắt buộc, chỉ để tham khảo)
- Cần cấu hình trong VNPay merchant portal

## Cấu Hình cho Testing

### 1. Cấu hình trong file `.env`:

```env
# VNPay Configuration
VNP_TMN_CODE=DHXDTEST
VNP_HASH_SECRET=00N0EYXHIRGRWYSVYU2J5YJQFKINETWE
VNP_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNP_RETURN_URL=http://localhost:7000/api/payment/vnpay-return
VNP_IPN_URL=http://localhost:7000/api/payment/vnpay-ipn
```

### 2. Cấu hình trong VNPay Merchant Portal:

Đăng nhập vào [VNPay Merchant Portal](https://sandbox.vnpayment.vn/merchantv2/) và cấu hình:

- **Return URL**: `http://localhost:7000/api/payment/vnpay-return` (hoặc production URL)
- **IPN URL**: `http://localhost:7000/api/payment/vnpay-ipn` (hoặc production URL)

**Lưu ý**: Với local development, bạn cần:
1. Sử dụng **ngrok** để expose local server:
   ```bash
   ngrok http 7000
   ```
2. Sử dụng URL từ ngrok để cấu hình trong VNPay:
   - Return URL: `https://your-ngrok-url.ngrok.io/api/payment/vnpay-return`
   - IPN URL: `https://your-ngrok-url.ngrok.io/api/payment/vnpay-ipn`

### 3. Testing với Production:

Nếu bạn đã deploy lên server:
- Return URL: `https://yourdomain.com/api/payment/vnpay-return`
- IPN URL: `https://yourdomain.com/api/payment/vnpay-ipn`

## Kiểm Tra Endpoints

### Kiểm tra Return URL:
```bash
# Test với curl (sẽ redirect về frontend)
curl -I "http://localhost:7000/api/payment/vnpay-return?vnp_ResponseCode=00&vnp_TxnRef=TEST123"
```

### Kiểm tra IPN URL:
```bash
# Test với curl (sẽ trả về JSON)
curl "http://localhost:7000/api/payment/vnpay-ipn?vnp_ResponseCode=00&vnp_TxnRef=TEST123"
```

**Lưu ý**: Các request trên chỉ để kiểm tra endpoint có hoạt động, không có chữ ký hợp lệ nên sẽ trả về lỗi checksum.

## Logs và Debug

Cả 2 endpoints đều có logging chi tiết:

### Return URL logs:
- `=== VNPAY CALLBACK RECEIVED ===`
- `=== RETURN SIGN DATA ===`
- `=== RETURN COMPUTED HASH ===`
- `=== RETURN RECEIVED HASH ===`
- `=== PAYMENT SUCCESS REDIRECT DEBUG ===`

### IPN URL logs:
- `=== VNPAY IPN RECEIVED ===`
- `=== IPN SIGN DATA ===`
- `=== IPN COMPUTED HASH ===`
- `=== IPN RECEIVED HASH ===`
- `=== IPN PROCESSED SUCCESSFULLY ===`

Xem logs trong console của server để debug.

## Response Format

### Return URL:
- Redirect user về frontend với query parameters

### IPN URL:
- **Success**: `{RspCode: '00', Message: 'success'}`
- **Fail checksum**: `{RspCode: '97', Message: 'Fail checksum'}`
- **Order not found**: `{RspCode: '01', Message: 'Order not found'}`
- **Unknown error**: `{RspCode: '99', Message: 'Unknown error'}`

## Checklist cho Testing

- [ ] Return URL đã được cấu hình trong VNPay portal
- [ ] IPN URL đã được cấu hình trong VNPay portal
- [ ] Backend server đang chạy và accessible
- [ ] File `.env` đã được cấu hình đúng
- [ ] Với local: đã setup ngrok hoặc công cụ tương tự
- [ ] Đã test thanh toán thành công
- [ ] Đã test thanh toán thất bại
- [ ] Đã kiểm tra logs để đảm bảo cả 2 endpoints hoạt động
- [ ] Database đã được cập nhật đúng sau khi thanh toán

## Troubleshooting

### IPN không được gọi:
1. Kiểm tra IPN URL có public accessible không
2. Kiểm tra firewall/security groups có chặn request từ VNPay không
3. Kiểm tra logs trong VNPay merchant portal
4. Sử dụng ngrok để expose local server (cho development)

### Return URL không redirect:
1. Kiểm tra `FRONTEND_URL` trong `.env`
2. Kiểm tra CORS settings
3. Kiểm tra logs để xem có lỗi gì không

### Checksum failed:
1. Kiểm tra `VNP_HASH_SECRET` có đúng không
2. Kiểm tra cách encode parameters có đúng chuẩn VNPay không
3. So sánh computed hash và received hash trong logs

