// QQ Email Manager - 懒将军的邮箱助手 🦞
import { ImapFlow } from 'imapflow';
import nodemailer from 'nodemailer';

const CONFIG = {
  email: '2722298217@qq.com',
  imap: {
    host: 'imap.qq.com',
    port: 993,
    secure: true
  },
  smtp: {
    host: 'smtp.qq.com',
    port: 465,
    secure: true
  }
};

let authCode = 'hzkvrkixgxyeddhf'; // 授权码

// 创建 IMAP 客户端
async function createImapClient() {
  const client = new ImapFlow({
    host: CONFIG.imap.host,
    port: CONFIG.imap.port,
    secure: CONFIG.imap.secure,
    auth: {
      user: CONFIG.email,
      pass: authCode
    },
    logger: false
  });
  
  await client.connect();
  return client;
}

// 获取邮件列表
export async function listInbox(options = {}) {
  const { limit = 10, unread = false } = options;
  
  const client = await createImapClient();
  
  try {
    await client.mailboxOpen('INBOX');
    
    const search = unread ? { unseen: true } : { all: true };
    const messages = [];
    
    for await (const msg of client.fetch(search, { 
      envelope: true, 
      flags: true,
      source: false 
    })) {
      messages.push({
        id: msg.seq,
        from: msg.envelope.from?.[0]?.address,
        subject: msg.envelope.subject,
        date: msg.envelope.date,
        unread: !msg.flags.includes('\\Seen')
      });
      
      if (messages.length >= limit) break;
    }
    
    return messages;
  } finally {
    await client.logout();
  }
}

// 读取邮件详情
export async function readEmail(seqNumber) {
  const client = await createImapClient();
  
  try {
    await client.mailboxOpen('INBOX');
    
    const msg = await client.download(seqNumber, { 
      source: true,
      flags: true 
    });
    
    // 标记为已读
    await client.messageFlagsAdd({ seq: seqNumber }, ['\\Seen']);
    
    return {
      from: msg.envelope?.from?.[0]?.address,
      subject: msg.envelope?.subject,
      date: msg.envelope?.date,
      body: msg.source?.toString()
    };
  } finally {
    await client.logout();
  }
}

// 创建 SMTP 发送器
function createTransporter() {
  return nodemailer.createTransport({
    host: CONFIG.smtp.host,
    port: CONFIG.smtp.port,
    secure: CONFIG.smtp.secure,
    auth: {
      user: CONFIG.email,
      pass: authCode
    }
  });
}

// 发送邮件
export async function sendEmail(to, subject, text, html = null) {
  const transporter = createTransporter();
  
  const info = await transporter.sendMail({
    from: `"懒将军的龙虾" <${CONFIG.email}>`,
    to: to,
    subject: subject,
    text: text,
    html: html || text
  });
  
  return {
    success: true,
    messageId: info.messageId
  };
}

// 搜索邮件
export async function searchEmails(query, limit = 10) {
  const client = await createImapClient();
  
  try {
    await client.mailboxOpen('INBOX');
    
    const messages = [];
    
    for await (const msg of client.fetch({ body: query }, { 
      envelope: true, 
      flags: true 
    })) {
      messages.push({
        id: msg.seq,
        from: msg.envelope.from?.[0]?.address,
        subject: msg.envelope.subject,
        date: msg.envelope.date,
        unread: !msg.flags.includes('\\Seen')
      });
      
      if (messages.length >= limit) break;
    }
    
    return messages;
  } finally {
    await client.logout();
  }
}

// 标记邮件为已读
export async function markAsRead(seqNumber) {
  const client = await createImapClient();
  
  try {
    await client.mailboxOpen('INBOX');
    await client.messageFlagsAdd({ seq: seqNumber }, ['\\Seen']);
    return { success: true };
  } finally {
    await client.logout();
  }
}

// 删除邮件
export async function deleteEmail(seqNumber) {
  const client = await createImapClient();
  
  try {
    await client.mailboxOpen('INBOX');
    await client.messageFlagsAdd({ seq: seqNumber }, ['\\Deleted']);
    await client.mailboxClose(); // 实际删除
    return { success: true };
  } finally {
    await client.logout();
  }
}

// CLI 交互
async function main() {
  console.log('🦞 懒将军的 QQ 邮箱管理器');
  console.log('========================\n');
  
  const args = process.argv.slice(2);
  const command = args[0];
  
  switch (command) {
    case 'list':
      const limit = parseInt(args[1]) || 10;
      const unread = args.includes('--unread');
      const emails = await listInbox({ limit, unread });
      console.log(`\n📧 收件箱 (${emails.length} 封):\n`);
      emails.forEach((email, i) => {
        console.log(`${i + 1}. [${email.unread ? '未读' : '已读'}] ${email.from}`);
        console.log(`   主题：${email.subject}`);
        console.log(`   时间：${email.date}\n`);
      });
      break;
      
    case 'read':
      if (!args[1]) {
        console.log('用法：node email-manager.js read <序号>');
        return;
      }
      const email = await readEmail(parseInt(args[1]));
      console.log(`\n📧 邮件详情:\n`);
      console.log(`发件人：${email.from}`);
      console.log(`主题：${email.subject}`);
      console.log(`时间：${email.date}`);
      console.log(`\n内容:\n${email.body}\n`);
      break;
      
    case 'send':
      if (args.length < 4) {
        console.log('用法：node email-manager.js send <收件人> <主题> <内容>');
        return;
      }
      const [, to, subject, ...textParts] = args;
      const text = textParts.join(' ');
      const result = await sendEmail(to, subject, text);
      console.log(`\n✅ 邮件已发送！Message ID: ${result.messageId}\n`);
      break;
      
    case 'search':
      if (!args[1]) {
        console.log('用法：node email-manager.js search <关键词>');
        return;
      }
      const query = args[1];
      const results = await searchEmails(query);
      console.log(`\n🔍 搜索结果 (${results.length} 封):\n`);
      results.forEach((email, i) => {
        console.log(`${i + 1}. [${email.unread ? '未读' : '已读'}] ${email.from}`);
        console.log(`   主题：${email.subject}`);
        console.log(`   时间：${email.date}\n`);
      });
      break;
      
    case 'delete':
      if (!args[1]) {
        console.log('用法：node email-manager.js delete <序号>');
        return;
      }
      await deleteEmail(parseInt(args[1]));
      console.log('\n✅ 邮件已删除\n');
      break;
      
    default:
      console.log('🦞 QQ 邮箱管理器 - 可用命令:');
      console.log('');
      console.log('  list [数量] [--unread]     列出邮件');
      console.log('  read <序号>                读取邮件详情');
      console.log('  send <收件人> <主题> <内容>  发送邮件');
      console.log('  search <关键词>            搜索邮件');
      console.log('  delete <序号>              删除邮件');
      console.log('');
  }
}

// 如果直接运行
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { CONFIG, createImapClient, createTransporter };
