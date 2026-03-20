const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const app = express();

// 端口优先用平台环境变量，本地默认3000（部署必备）
const port = process.env.PORT || 3000;

// 全局中间件：允许跨域 + 解析JSON请求体
app.use(cors());
app.use(express.json());

// 邮箱配置（部署后用Vercel环境变量，本地测试可临时填）
const transporter = nodemailer.createTransport({
  service: 'qq', // 固定值，不用改
  auth: {
    // 部署后用环境变量，本地测试可临时替换成你的信息（部署前删掉）
    user: process.env.EMAIL_USER || '你的QQ邮箱@qq.com',
    pass: process.env.EMAIL_PASS || '你的QQ邮箱授权码'
  }
});

// 根路径：验证服务是否运行
app.get('/', (req, res) => {
  res.send(`
    <h1>✅ 邮箱验证服务已启动</h1>
    <p>公网访问地址：${req.protocol}://${req.get('host')}</p>
    <p>发送验证码接口：POST ${req.protocol}://${req.get('host')}/send-code</p>
  `);
});

// 核心接口：发送验证码
app.post('/send-code', async (req, res) => {
  // 校验请求参数
  if (!req.body.email) {
    return res.json({ success: false, message: '请输入邮箱地址' });
  }

  // 生成6位随机验证码
  const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
  
  try {
    // 发送邮件
    await transporter.sendMail({
      from: `邮箱验证服务 <${process.env.EMAIL_USER || '你的QQ邮箱@qq.com'}>`,
      to: req.body.email,
      subject: '【验证码】您的邮箱验证请求',
      text: `您的验证码是：${verifyCode}，5分钟内有效，请妥善保管。`,
      html: `<h3>您的验证码：</h3><p style="font-size:20px;color:#1677ff;">${verifyCode}</p><p>5分钟内有效，请妥善保管。</p>`
    });

    res.json({ 
      success: true, 
      message: '验证码发送成功，请查收邮箱',
      code: verifyCode // 仅测试用，正式环境不要返回验证码！
    });
  } catch (err) {
    console.error('邮件发送失败：', err);
    res.json({ 
      success: false, 
      message: `发送失败：${err.message || '服务器异常'}` 
    });
  }
});

// 启动服务（0.0.0.0允许公网访问）
app.listen(port, '0.0.0.0', () => {
  console.log(`✅ 服务运行在：http://localhost:${port}`);
  console.log(`✅ 局域网访问：http://10.44.44.137:${port}`);
});