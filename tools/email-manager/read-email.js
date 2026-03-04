// 读取邮件详情（包括附件信息）
import { ImapFlow } from 'imapflow';

const CONFIG = {
  email: '2722298217@qq.com',
  authCode: 'hzkvrkixgxyeddhf'
};

const seqNumber = parseInt(process.argv[2]);

if (!seqNumber) {
  console.log('用法：node read-email.js <邮件序号>');
  process.exit(1);
}

async function readEmail() {
  const client = new ImapFlow({
    host: 'imap.qq.com',
    port: 993,
    secure: true,
    auth: {
      user: CONFIG.email,
      pass: CONFIG.authCode
    },
    logger: false
  });

  try {
    await client.connect();
    await client.mailboxOpen('INBOX');
    
    // 获取邮件结构和内容
    const msg = await client.download(seqNumber, { 
      envelope: true,
      flags: true,
      source: true,
      bodyStructure: true
    });
    
    // 标记为已读
    await client.messageFlagsAdd({ seq: seqNumber }, ['\\Seen']);
    
    const result = {
      from: msg.envelope?.from?.[0]?.address,
      subject: msg.envelope?.subject,
      date: msg.envelope?.date?.toISOString(),
      hasAttachments: msg.envelope?.attachments?.length > 0,
      attachments: msg.envelope?.attachments?.map(a => ({
        filename: a.filename,
        mimeType: a.mimeType,
        size: a.size
      }))
    };
    
    console.log(JSON.stringify(result, null, 2));
    
    await client.logout();
  } catch (err) {
    console.log(JSON.stringify({ error: err.message }));
    process.exit(1);
  }
}

readEmail();
