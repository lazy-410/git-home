// 读取邮件正文
import { ImapFlow } from 'imapflow';

const CONFIG = {
  email: '2722298217@qq.com',
  authCode: 'hzkvrkixgxyeddhf'
};

const seqNumber = parseInt(process.argv[2]);

async function readBody() {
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
    
    const msg = await client.download(seqNumber, { 
      source: true,
      envelope: true
    });
    
    await client.messageFlagsAdd({ seq: seqNumber }, ['\\Seen']);
    await client.logout();
    
    // 返回原始邮件内容
    console.log(msg.source.toString());
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

readBody();
