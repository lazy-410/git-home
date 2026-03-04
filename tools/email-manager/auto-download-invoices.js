// 自动下载发票脚本
import fs from 'fs';
import path from 'path';
import fetch from 'axios';
import { fileURLToPath } from 'url';

// ES Module 方式获取 __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 发票代码
const INVOICE_CODES = [
  '26112000000064565551',  // 邮件493
  '26112000000065289031'   // 邮件494
];

// 下载目录
const DOWNLOAD_DIR = path.join(__dirname, 'invoices');

// 确保下载目录存在
if (!fs.existsSync(DOWNLOAD_DIR)) {
  fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

console.log('🦞 开始自动下载发票...');
console.log(`下载目录: ${DOWNLOAD_DIR}`);

// 百望云发票URL模板
const BAIWANG_BASE_URL = 'https://invoice.baiwang.cn/invoice/invoice/view';

/**
 * 下载单个发票
 */
async function downloadInvoice(invoiceCode) {
  const url = `${BAIWANG_BASE_URL}?code=${invoiceCode}`;
  const filename = `invoice_${invoiceCode}.pdf`;
  const filepath = path.join(DOWNLOAD_DIR, filename);
  
  console.log(`📄 正在下载发票: ${invoiceCode}`);
  console.log(`🔗 链接: ${url}`);
  
  try {
    // 使用 fetch 获取页面内容
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const html = await response.text();
    
    // 检查是否是发票页面
    if (html.includes('发票') || html.includes('Invoice')) {
      console.log(`✅ 找到发票页面: ${invoiceCode}`);
      
      // 保存HTML内容（可以后续解析PDF链接）
      const htmlFilename = `invoice_${invoiceCode}.html`;
      const htmlFilepath = path.join(DOWNLOAD_DIR, htmlFilename);
      
      fs.writeFileSync(htmlFilepath, html, 'utf8');
      console.log(`💾 保存HTML文件: ${htmlFilename}`);
      
      return {
        success: true,
        invoiceCode,
        htmlFilepath,
        message: 'HTML文件已保存，需要手动下载PDF'
      };
    } else {
      throw new Error('未找到发票内容，可能需要登录或验证');
    }
    
  } catch (error) {
    console.error(`❌ 下载失败: ${invoiceCode}`, error.message);
    
    return {
      success: false,
      invoiceCode,
      error: error.message,
      message: '下载失败，可能需要手动操作'
    };
  }
}

/**
 * 主函数
 */
async function main() {
  const results = [];
  
  for (const invoiceCode of INVOICE_CODES) {
    const result = await downloadInvoice(invoiceCode);
    results.push(result);
    
    // 添加延迟，避免请求过快
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  // 输出总结
  console.log('\n📊 下载总结:');
  console.log('='.repeat(50));
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  
  console.log(`✅ 成功: ${successful.length}`);
  console.log(`❌ 失败: ${failed.length}`);
  
  if (successful.length > 0) {
    console.log('\n📁 成功文件:');
    successful.forEach(result => {
      console.log(`  - ${result.invoiceCode}: ${result.htmlFilepath}`);
    });
  }
  
  if (failed.length > 0) {
    console.log('\n❌ 失败原因:');
    failed.forEach(result => {
      console.log(`  - ${result.invoiceCode}: ${result.error}`);
    });
  }
  
  console.log('\n💡 提示:');
  console.log('1. 下载的HTML文件包含发票信息');
  console.log('2. 可能需要手动点击页面中的"下载PDF"按钮');
  console.log('3. 或者使用浏览器打开链接手动下载');
}

// 运行主函数
main().catch(console.error);