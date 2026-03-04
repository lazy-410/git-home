#!/usr/bin/env node
// 懒将军的快捷邮箱管理 - 输出 JSON 格式方便集成
import { ImapFlow } from 'imapflow';
import nodemailer from 'nodemailer';

const CONFIG = {
  email: '2722298217@qq.com',
  authCode: 'hzkvrkixgxyeddhf'
};

async function createClient() {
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
  await client.connect();
  return client;
}

const command = process.argv[2];

try {
  switch (command) {
    case 'status': {
      const client = await createClient();
      await client.mailboxOpen('INBOX');
      const status = await client.status();
      await client.logout();
      console.log(JSON.stringify({
        success: true,
        total: status.messages,
        unseen: status.messagesUnseen
      }));
      break;
    }
    
    case 'list': {
      const limit = parseInt(process.argv[3]) || 5;
      const client = await createClient();
      await client.mailboxOpen('INBOX');
      const emails = [];
      for await (const msg of client.fetch({ unseen: true }, { envelope: true, flags: true })) {
        emails.push({
          id: msg.seq,
          from: msg.envelope.from?.[0]?.address,
          subject: msg.envelope.subject,
          date: msg.envelope.date?.toISOString(),
          unread: !Array.from(msg.flags || []).includes('\\Seen')
        });
        if (emails.length >= limit) break;
      }
      await client.logout();
      console.log(JSON.stringify({ success: true, emails }));
      break;
    }
    
    case 'send': {
      const [, to, subject, ...textParts] = process.argv.slice(3);
      const text = textParts.join(' ');
      const transporter = nodemailer.createTransport({
        host: 'smtp.qq.com',
        port: 465,
        secure: true,
        auth: { user: CONFIG.email, pass: CONFIG.authCode }
      });
      const info = await transporter.sendMail({
        from: `"懒将军的龙虾" <${CONFIG.email}>`,
        to, subject, text
      });
      console.log(JSON.stringify({ success: true, messageId: info.messageId }));
      break;
    }
    
    default:
      console.log(JSON.stringify({
        success: false,
        error: '用法：node quick-manage.js <status|list|send> [参数]'
      }));
  }
} catch (err) {
  console.log(JSON.stringify({ success: false, error: err.message }));
}
