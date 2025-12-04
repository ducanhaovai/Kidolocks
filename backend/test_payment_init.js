/**
 * Test Case: Khởi tạo giao dịch VNPay
 * 
 * Mục đích: Kiểm tra việc khởi tạo giao dịch chuyển hướng thành công 
 * sang trang thanh toán của VNPAY-QR với đầy đủ các tham số yêu cầu
 */

require('dotenv').config();
const axios = require('axios');
const moment = require('moment');
const crypto = require('crypto');

// ==================== CONFIG ====================
const BASE_URL = process.env.BASE_URL || 'http://localhost:7000';
const VNP_TMN_CODE = process.env.VNP_TMN_CODE || 'DHXDTEST';
const VNP_HASH_SECRET = process.env.VNP_HASH_SECRET || '00N0EYXHIRGRWYSVYU2J5YJQFKINETWE';
const VNP_URL = process.env.VNP_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';

// Test data - Sử dụng ID thực tế từ database
const TEST_DATA = {
  phu_huynh_id: 29, // VU TUAN KIET - ID có trong DB
  thong_tin_goi_id: 3, // Gói 1 thiết bị - ID có trong DB
  // JWT token nếu cần authentication (lấy từ login)
  auth_token: null // Sẽ được set sau khi login nếu cần
};

// ==================== HELPER FUNCTIONS ====================

// Sort object keys
function sortObject(obj) {
  const sorted = {};
  Object.keys(obj)
    .sort()
    .forEach((k) => {
      sorted[k] = obj[k];
    });
  return sorted;
}

// Encode theo chuẩn VNPAY
function encodeVnpay(value) {
  return encodeURIComponent(value).replace(/%20/g, "+");
}

// Build signData
function buildSignData(params) {
  params = sortObject(params);
  const parts = [];
  Object.keys(params).forEach((k) => {
    if (!params[k]) return;
    const v = String(params[k]);
    const ev = encodeVnpay(v);
    parts.push(`${k}=${ev}`);
  });
  return parts.join("&");
}

// Verify URL structure
function verifyVnpayUrl(url) {
  console.log('\n=== VERIFYING VNPAY URL ===');
  
  try {
    const urlObj = new URL(url);
    const params = new URLSearchParams(urlObj.search);
    
    console.log('URL Base:', urlObj.origin + urlObj.pathname);
    console.log('\n=== CHECKING REQUIRED PARAMETERS ===');
    
    const requiredParams = {
      'vnp_Amount': 'Số tiền thanh toán (đã nhân 100)',
      'vnp_Command': 'Lệnh thanh toán (phải là "pay")',
      'vnp_CreateDate': 'Thời gian tạo giao dịch (YYYYMMDDHHmmss)',
      'vnp_CurrCode': 'Loại tiền tệ (phải là "VND")',
      'vnp_ExpireDate': 'Thời gian hết hạn (YYYYMMDDHHmmss)',
      'vnp_IpAddr': 'IP khách hàng',
      'vnp_Locale': 'Ngôn ngữ (phải là "vn")',
      'vnp_OrderInfo': 'Thông tin đơn hàng',
      'vnp_OrderType': 'Loại đơn hàng',
      'vnp_ReturnUrl': 'URL trả về sau thanh toán',
      'vnp_TmnCode': 'Mã terminal (Terminal Code)',
      'vnp_TxnRef': 'Mã tham chiếu giao dịch',
      'vnp_Version': 'Phiên bản API (phải là "2.1.0")',
      'vnp_SecureHash': 'Chữ ký xác thực',
      'vnp_SecureHashType': 'Loại chữ ký (phải là "SHA512")'
    };
    
    let allParamsPresent = true;
    const missingParams = [];
    const presentParams = {};
    
    for (const [param, description] of Object.entries(requiredParams)) {
      const value = params.get(param);
      if (value) {
        presentParams[param] = value;
        console.log(`✓ ${param}: ${value} - ${description}`);
      } else {
        missingParams.push(param);
        console.log(`✗ ${param}: MISSING - ${description}`);
        allParamsPresent = false;
      }
    }
    
    // Verify parameter values
    console.log('\n=== VERIFYING PARAMETER VALUES ===');
    
    const checks = [
      {
        param: 'vnp_Command',
        expected: 'pay',
        actual: params.get('vnp_Command'),
        pass: params.get('vnp_Command') === 'pay'
      },
      {
        param: 'vnp_Version',
        expected: '2.1.0',
        actual: params.get('vnp_Version'),
        pass: params.get('vnp_Version') === '2.1.0'
      },
      {
        param: 'vnp_CurrCode',
        expected: 'VND',
        actual: params.get('vnp_CurrCode'),
        pass: params.get('vnp_CurrCode') === 'VND'
      },
      {
        param: 'vnp_Locale',
        expected: 'vn',
        actual: params.get('vnp_Locale'),
        pass: params.get('vnp_Locale') === 'vn'
      },
      {
        param: 'vnp_SecureHashType',
        expected: 'SHA512',
        actual: params.get('vnp_SecureHashType'),
        pass: params.get('vnp_SecureHashType') === 'SHA512'
      }
    ];
    
    checks.forEach(check => {
      if (check.pass) {
        console.log(`✓ ${check.param}: "${check.actual}" (đúng)`);
      } else {
        console.log(`✗ ${check.param}: "${check.actual}" (sai, mong đợi: "${check.expected}")`);
      }
    });
    
    // Verify date formats
    console.log('\n=== VERIFYING DATE FORMATS ===');
    const createDate = params.get('vnp_CreateDate');
    const expireDate = params.get('vnp_ExpireDate');
    
    if (createDate && /^\d{14}$/.test(createDate)) {
      const createMoment = moment(createDate, 'YYYYMMDDHHmmss');
      console.log(`✓ vnp_CreateDate: "${createDate}" (${createMoment.format('YYYY-MM-DD HH:mm:ss')})`);
    } else {
      console.log(`✗ vnp_CreateDate: "${createDate}" (sai định dạng, cần YYYYMMDDHHmmss)`);
    }
    
    if (expireDate && /^\d{14}$/.test(expireDate)) {
      const expireMoment = moment(expireDate, 'YYYYMMDDHHmmss');
      console.log(`✓ vnp_ExpireDate: "${expireDate}" (${expireMoment.format('YYYY-MM-DD HH:mm:ss')})`);
      
      // Verify expire date is after create date
      if (createDate && expireDate) {
        const createMoment = moment(createDate, 'YYYYMMDDHHmmss');
        const expireMoment = moment(expireDate, 'YYYYMMDDHHmmss');
        if (expireMoment.isAfter(createMoment)) {
          console.log(`✓ Thời gian hết hạn hợp lệ (sau thời gian tạo)`);
        } else {
          console.log(`✗ Thời gian hết hạn không hợp lệ (phải sau thời gian tạo)`);
        }
      }
    } else {
      console.log(`✗ vnp_ExpireDate: "${expireDate}" (sai định dạng, cần YYYYMMDDHHmmss)`);
    }
    
    // Verify signature
    console.log('\n=== VERIFYING SIGNATURE ===');
    const receivedHash = params.get('vnp_SecureHash');
    params.delete('vnp_SecureHash');
    params.delete('vnp_SecureHashType');
    
    const sortedParams = {};
    params.forEach((value, key) => {
      sortedParams[key] = value;
    });
    
    const signData = buildSignData(sortedParams);
    const hmac = crypto.createHmac("sha512", VNP_HASH_SECRET);
    const computedHash = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
    
    if (receivedHash && receivedHash.toLowerCase() === computedHash.toLowerCase()) {
      console.log(`✓ Chữ ký hợp lệ`);
      console.log(`  Received: ${receivedHash.substring(0, 20)}...`);
      console.log(`  Computed: ${computedHash.substring(0, 20)}...`);
    } else {
      console.log(`✗ Chữ ký KHÔNG hợp lệ`);
      console.log(`  Received: ${receivedHash}`);
      console.log(`  Computed: ${computedHash}`);
    }
    
    console.log('\n=== TEST RESULT SUMMARY ===');
    if (allParamsPresent && missingParams.length === 0) {
      console.log('✓ TẤT CẢ CÁC THAM SỐ ĐỀU CÓ MẶT');
    } else {
      console.log(`✗ THIẾU ${missingParams.length} THAM SỐ:`, missingParams.join(', '));
    }
    
    return {
      allParamsPresent,
      missingParams,
      presentParams,
      urlValid: url.startsWith(VNP_URL) || url.startsWith('https://sandbox.vnpayment.vn')
    };
    
  } catch (error) {
    console.error('✗ Lỗi khi parse URL:', error.message);
    return { error: error.message };
  }
}

// ==================== TEST FUNCTIONS ====================

async function testPaymentInit() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║  TEST CASE: Khởi tạo giao dịch VNPay (INIT Action)        ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  
  console.log('\n=== TEST CONFIGURATION ===');
  console.log('Base URL:', BASE_URL);
  console.log('VNPay URL:', VNP_URL);
  console.log('Terminal Code (TmnCode):', VNP_TMN_CODE);
  console.log('Test Data:', JSON.stringify(TEST_DATA, null, 2));
  
  try {
    // Step 1: Gọi API tạo thanh toán
    console.log('\n=== STEP 1: GỌI API TẠO THANH TOÁN ===');
    console.log(`POST ${BASE_URL}/api/payment/create`);
    
    const headers = {};
    if (TEST_DATA.auth_token) {
      headers['Authorization'] = `Bearer ${TEST_DATA.auth_token}`;
    }
    
    const response = await axios.post(
      `${BASE_URL}/api/payment/create`,
      {
        phu_huynh_id: TEST_DATA.phu_huynh_id,
        thong_tin_goi_id: TEST_DATA.thong_tin_goi_id
      },
      { headers, timeout: 10000 }
    );
    
    console.log('✓ Response Status:', response.status);
    console.log('✓ Response Data:', JSON.stringify(response.data, null, 2));
    
    if (!response.data.success) {
      throw new Error(`API trả về lỗi: ${response.data.message}`);
    }
    
    const paymentUrl = response.data.data.payment_url;
    const orderId = response.data.data.order_id;
    
    console.log('\n=== STEP 2: KIỂM TRA PAYMENT URL ===');
    console.log('Payment URL:', paymentUrl);
    console.log('Order ID:', orderId);
    
    // Step 2: Verify URL structure and parameters
    const verification = verifyVnpayUrl(paymentUrl);
    
    // Step 3: Summary
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                    TEST RESULT SUMMARY                      ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    
    const testResults = {
      'API Response': response.data.success ? '✓ PASS' : '✗ FAIL',
      'Payment URL Generated': paymentUrl ? '✓ PASS' : '✗ FAIL',
      'All Parameters Present': verification.allParamsPresent ? '✓ PASS' : '✗ FAIL',
      'URL Format Valid': verification.urlValid ? '✓ PASS' : '✗ FAIL'
    };
    
    Object.entries(testResults).forEach(([test, result]) => {
      console.log(`${result} - ${test}`);
    });
    
    if (verification.allParamsPresent && verification.urlValid && response.data.success) {
      console.log('\n🎉 TEST CASE PASSED: Khởi tạo giao dịch thành công!');
      console.log('\n📋 NEXT STEPS:');
      console.log('1. Mở URL sau trong browser để xem trang thanh toán VNPay:');
      console.log(`   ${paymentUrl}`);
      console.log('\n2. Hoặc sử dụng lệnh curl để kiểm tra redirect:');
      console.log(`   curl -I "${paymentUrl}"`);
      console.log('\n3. Kiểm tra xem VNPay có hiển thị màn hình thanh toán không');
    } else {
      console.log('\n❌ TEST CASE FAILED: Có lỗi trong quá trình khởi tạo!');
      if (!verification.allParamsPresent) {
        console.log('   - Thiếu các tham số:', verification.missingParams.join(', '));
      }
    }
    
    return {
      success: verification.allParamsPresent && verification.urlValid && response.data.success,
      paymentUrl,
      orderId,
      verification
    };
    
  } catch (error) {
    console.error('\n❌ TEST FAILED WITH ERROR:');
    console.error('Error Message:', error.message);
    if (error.response) {
      console.error('Response Status:', error.response.status);
      console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
    }
    if (error.request) {
      console.error('No response received. Check if server is running at:', BASE_URL);
    }
    throw error;
  }
}

// ==================== MAIN ====================

async function main() {
  try {
    await testPaymentInit();
  } catch (error) {
    console.error('\nFatal error:', error);
    process.exit(1);
  }
}

// Run test if called directly
if (require.main === module) {
  main();
}

module.exports = { testPaymentInit, verifyVnpayUrl };

