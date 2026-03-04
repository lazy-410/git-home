// 快速测试连接
import { ImapFlow } from 'imapflow';

const client = new ImapFlow({
  host: 'imap.qq.com',
  port: 993,
  secure: true,
  auth: {
    user: '2722298217@qq.com',
    pass: 'hzkvrkixgxyeddhf'
  },
  logger: false
});

console.log('🦞 正在连接 QQ 邮箱...');

try {
  await client.connect();
  console.log('✅ 连接成功！');
  
  await client.mailboxOpen('INBOX');
  console.log('✅ 收件箱已打开');
  
  const status = await client.status();
  console.log(`📧 收件箱共有 ${status.messages} 封邮件`);
  console.log(`📬 未读邮件：${status.messagesUnseen} 封`);
  
  await client.logout();
  console.log('✅ 已断开连接');
} catch (err) {
  console.error('❌ 连接失败:', err.message);
  process.exit(1);
}
