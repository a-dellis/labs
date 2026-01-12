const nodemailer = require("nodemailer");

function getTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) return null;

  const port = Number(SMTP_PORT);
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

async function sendVerifyEmail(to, verifyUrl) {
  const transport = getTransport();

  if (!transport) {
    console.log("[VERIFY EMAIL LINK]", verifyUrl);
    return;
  }

  const from = process.env.EMAIL_FROM || process.env.SMTP_USER;

  await transport.sendMail({
    from,
    to,
    subject: "Подтверждение email",
    html: `
      <h3>Подтверждение email</h3>
      <p>Нажмите на ссылку, чтобы подтвердить email:</p>
      <a href="${verifyUrl}">${verifyUrl}</a>
    `,
  });
}

async function sendResetPasswordEmail(to, resetUrl) {
  const transport = getTransport();

  if (!transport) {
    console.log("[RESET PASSWORD LINK]", resetUrl);
    return;
  }

  const from = process.env.EMAIL_FROM || process.env.SMTP_USER;

  await transport.sendMail({
    from,
    to,
    subject: "Восстановление пароля",
    html: `
      <h3>Восстановление пароля</h3>
      <p>Нажмите на ссылку, чтобы задать новый пароль:</p>
      <a href="${resetUrl}">${resetUrl}</a>
      <p>Если вы не запрашивали восстановление пароля — просто игнорируйте это письмо.</p>
    `,
  });
}

module.exports = { sendVerifyEmail, sendResetPasswordEmail };
