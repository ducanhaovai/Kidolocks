/**
 * Test Case: Khởi tạo giao dịch VNPay (INIT Action)
 * Kiểm tra Payment URL có đầy đủ 15 tham số yêu cầu
 */

require('dotenv').config({ path: './env' });
const crypto = require('crypto');

// ==================== CONFIG ====================
const VNP_TMN_CODE = process.env.VNP_TMN_CODE || 'DHXDTEST';
const VNP_HASH_SECRET = process.env.VNP_HASH_SECRET || '00N0EYXHIRGRWYSVYU2J5YJQFKINETWE';
const VNP_URL = process.env.VNP_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
const VNP_RETURN_URL = process.env.VNP_RETURN_URL || 'http://localhost:7000/api/payment/vnpay-return';

// Helper: Format date theo chuẩn VNPay (YYYYMMDDHHmmss)
function formatVNPayDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

// Test data
const now = new Date();
const TEST_ORDER_ID = `KIDLOCK_${formatVNPayDate(now)}_TEST`;
const TEST_AMOUNT = 500000; // 500,000 VND
const TEST_IP = '127.0.0.1';
const TEST_ORDER_INFO = 'Thanh toan goi Test Package';

// ==================== HELPER FUNCTIONS ====================

function sortObject(obj) {
  const sorted = {};
  Object.keys(obj).sort().forEach((k) => {
    sorted[k] = obj[k];
  });
  return sorted;
}

function encodeVnpay(value) {
  return encodeURIComponent(value).replace(/%20/g, "+");
}

function buildVnpUrl(params) {
  params = sortObject(params);
  const encoded = {};
  const parts = [];
  
  Object.keys(params).forEach((k) => {
    if (!params[k]) return;
    const v = String(params[k]);
    const ev = encodeVnpay(v);
    encoded[k] = ev;
    parts.push(`${k}=${ev}`);
  });
  
  const signData = parts.join("&");
  const hmac = crypto.createHmac("sha512", VNP_HASH_SECRET);
  const signature = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
  
  encoded["vnp_SecureHash"] = signature;
  encoded["vnp_SecureHashType"] = "SHA512";
  
  const qs = Object.keys(encoded)
    .map((k) => `${k}=${encoded[k]}`)
    .join("&");
  
  return { url: `${VNP_URL}?${qs}`, signData, signature };
}

// ==================== TEST ====================

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║  TEST CASE: Khởi tạo giao dịch VNPay (INIT Action)        ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

const createDate = formatVNPayDate(now);
const expireDateObj = new Date(now.getTime() + 15 * 60000); // Thêm 15 phút
const expireDate = formatVNPayDate(expireDateObj);

console.log('=== STEP 1: TẠO PAYMENT PARAMETERS ===');
let vnp_Params = {
  vnp_Version: "2.1.0",
  vnp_Command: "pay",
  vnp_TmnCode: VNP_TMN_CODE,
  vnp_Locale: "vn",
  vnp_CurrCode: "VND",
  vnp_TxnRef: TEST_ORDER_ID,
  vnp_OrderInfo: TEST_ORDER_INFO,
  vnp_OrderType: "other",
  vnp_Amount: String(TEST_AMOUNT * 100),
  vnp_ReturnUrl: VNP_RETURN_URL,
  vnp_IpAddr: TEST_IP,
  vnp_CreateDate: createDate,
  vnp_ExpireDate: expireDate,
};

console.log('✓ Terminal Code (TmnCode):', VNP_TMN_CODE);
console.log('✓ Order ID:', TEST_ORDER_ID);
console.log('✓ Amount:', TEST_AMOUNT, 'VND');
console.log('✓ Create Date:', createDate);
console.log('✓ Expire Date:', expireDate);

console.log('\n=== STEP 2: BUILD PAYMENT URL ===');
const { url, signData, signature } = buildVnpUrl(vnp_Params);

console.log('✓ Payment URL đã được tạo thành công!');
console.log('✓ URL Length:', url.length, 'characters');

console.log('\n=== STEP 3: KIỂM TRA 15 THAM SỐ BẮT BUỘC ===');

try {
  const urlObj = new URL(url);
  const params = new URLSearchParams(urlObj.search);
  
  const requiredParams = [
    { key: 'vnp_Amount', name: 'vnp_Amount', desc: 'Số tiền thanh toán (đã nhân 100)' },
    { key: 'vnp_Command', name: 'vnp_Command', desc: 'Lệnh thanh toán' },
    { key: 'vnp_CreateDate', name: 'vnp_CreateDate', desc: 'Thời gian tạo giao dịch' },
    { key: 'vnp_CurrCode', name: 'vnp_CurrCode', desc: 'Loại tiền tệ' },
    { key: 'vnp_ExpireDate', name: 'vnp_ExpireDate', desc: 'Thời gian hết hạn' },
    { key: 'vnp_IpAddr', name: 'vnp_IpAddr', desc: 'IP địa chỉ khách hàng' },
    { key: 'vnp_Locale', name: 'vnp_Locale', desc: 'Ngôn ngữ' },
    { key: 'vnp_OrderInfo', name: 'vnp_OrderInfo', desc: 'Thông tin đơn hàng' },
    { key: 'vnp_OrderType', name: 'vnp_OrderType', desc: 'Loại đơn hàng' },
    { key: 'vnp_ReturnUrl', name: 'vnp_ReturnUrl', desc: 'URL trả về sau thanh toán' },
    { key: 'vnp_TmnCode', name: 'vnp_TmnCode', desc: 'Terminal Code' },
    { key: 'vnp_TxnRef', name: 'vnp_TxnRef', desc: 'Mã tham chiếu giao dịch' },
    { key: 'vnp_Version', name: 'vnp_Version', desc: 'Phiên bản API' },
    { key: 'vnp_SecureHash', name: 'vnp_SecureHash', desc: 'Chữ ký xác thực' },
    { key: 'vnp_SecureHashType', name: 'vnp_SecureHashType', desc: 'Loại chữ ký' }
  ];
  
  let allPresent = true;
  let presentCount = 0;
  const results = [];
  
  console.log('\nDanh sách tham số:');
  requiredParams.forEach((param, index) => {
    const value = params.get(param.key);
    if (value) {
      presentCount++;
      const displayValue = value.length > 50 ? value.substring(0, 50) + '...' : value;
      console.log(`  [✓] ${param.name}: ${displayValue}`);
      results.push({ param: param.name, status: '✓', value: displayValue });
    } else {
      allPresent = false;
      console.log(`  [ ] ${param.name}: MISSING`);
      results.push({ param: param.name, status: '✗', value: 'MISSING' });
    }
  });
  
  console.log('\n=== STEP 4: VERIFY GIÁ TRỊ THAM SỐ ===');
  
  const valueChecks = [
    { param: 'vnp_Command', expected: 'pay', actual: params.get('vnp_Command') },
    { param: 'vnp_Version', expected: '2.1.0', actual: params.get('vnp_Version') },
    { param: 'vnp_CurrCode', expected: 'VND', actual: params.get('vnp_CurrCode') },
    { param: 'vnp_Locale', expected: 'vn', actual: params.get('vnp_Locale') },
    { param: 'vnp_SecureHashType', expected: 'SHA512', actual: params.get('vnp_SecureHashType') },
    { param: 'vnp_TmnCode', expected: VNP_TMN_CODE, actual: params.get('vnp_TmnCode') }
  ];
  
  let allValuesCorrect = true;
  
  valueChecks.forEach(check => {
    if (check.actual === check.expected) {
      console.log(`  ✓ ${check.param}: "${check.actual}" (ĐÚNG)`);
    } else {
      console.log(`  ✗ ${check.param}: "${check.actual}" (SAI - mong đợi: "${check.expected}")`);
      allValuesCorrect = false;
    }
  });
  
  // Verify date formats
  const createDateParam = params.get('vnp_CreateDate');
  const expireDateParam = params.get('vnp_ExpireDate');
  
  if (createDateParam && /^\d{14}$/.test(createDateParam)) {
    const year = createDateParam.substring(0, 4);
    const month = createDateParam.substring(4, 6);
    const day = createDateParam.substring(6, 8);
    const hour = createDateParam.substring(8, 10);
    const min = createDateParam.substring(10, 12);
    const sec = createDateParam.substring(12, 14);
    console.log(`  ✓ vnp_CreateDate: "${createDateParam}" (${year}-${month}-${day} ${hour}:${min}:${sec})`);
  } else {
    console.log(`  ✗ vnp_CreateDate: "${createDateParam}" (Sai định dạng)`);
    allValuesCorrect = false;
  }
  
  if (expireDateParam && /^\d{14}$/.test(expireDateParam)) {
    const expireDateNum = parseInt(expireDateParam);
    const createDateNum = parseInt(createDateParam);
    if (expireDateNum > createDateNum) {
      const year = expireDateParam.substring(0, 4);
      const month = expireDateParam.substring(4, 6);
      const day = expireDateParam.substring(6, 8);
      const hour = expireDateParam.substring(8, 10);
      const min = expireDateParam.substring(10, 12);
      const sec = expireDateParam.substring(12, 14);
      console.log(`  ✓ vnp_ExpireDate: "${expireDateParam}" (${year}-${month}-${day} ${hour}:${min}:${sec}) - HỢP LỆ`);
    } else {
      console.log(`  ✗ vnp_ExpireDate: "${expireDateParam}" (Không hợp lệ - phải sau CreateDate)`);
      allValuesCorrect = false;
    }
  } else {
    console.log(`  ✗ vnp_ExpireDate: "${expireDateParam}" (Sai định dạng)`);
    allValuesCorrect = false;
  }
  
  // Verify signature
  console.log('\n=== STEP 5: VERIFY SIGNATURE ===');
  const receivedHash = params.get('vnp_SecureHash');
  const computedHash = signature;
  
  if (receivedHash && receivedHash.toLowerCase() === computedHash.toLowerCase()) {
    console.log(`  ✓ Chữ ký HỢP LỆ`);
    console.log(`    Computed: ${computedHash.substring(0, 40)}...`);
    console.log(`    Received: ${receivedHash.substring(0, 40)}...`);
  } else {
    console.log(`  ✗ Chữ ký KHÔNG HỢP LỆ`);
    allValuesCorrect = false;
  }
  
  // Final result
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║                    KẾT QUẢ TEST                            ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  
  const testPassed = allPresent && allValuesCorrect && presentCount === 15;
  
  console.log(`Tổng số tham số có mặt: ${presentCount}/15`);
  console.log(`Tất cả tham số đúng giá trị: ${allValuesCorrect ? 'Có' : 'Không'}`);
  console.log(`Chữ ký hợp lệ: ${receivedHash && receivedHash.toLowerCase() === computedHash.toLowerCase() ? 'Có' : 'Không'}`);
  
  if (testPassed) {
    console.log('\n✅ TEST PASSED: Tất cả điều kiện đều thỏa mãn!');
    console.log('\n📋 Payment URL:');
    console.log(url);
    console.log('\n💡 Bạn có thể copy URL trên và mở trong browser để test.');
  } else {
    console.log('\n❌ TEST FAILED: Có lỗi phát hiện!');
    if (presentCount < 15) {
      console.log(`   - Thiếu ${15 - presentCount} tham số`);
    }
    if (!allValuesCorrect) {
      console.log(`   - Có tham số không đúng giá trị`);
    }
  }
  
  // Export results for report
  module.exports = {
    testPassed,
    presentCount,
    totalParams: 15,
    url,
    results,
    terminalCode: VNP_TMN_CODE,
    orderId: TEST_ORDER_ID,
    amount: TEST_AMOUNT
  };
  
} catch (error) {
  console.error('❌ Lỗi khi parse URL:', error.message);
  module.exports = {
    testPassed: false,
    error: error.message
  };
}

