// Outgoing mail goes through Resend. Without RESEND_API_KEY the site still runs, just without emailed codes.
export const mailOn = (env) => !!env.RESEND_API_KEY;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export async function sendMail(env, { to, subject, text, html, replyTo }) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.MAIL_FROM || "DemoSwap <hello@trydemoswap.com>", to: [to], subject, text, html, reply_to: replyTo || undefined,
    }),
  });
  if (!r.ok) console.error("mail", r.status, (await r.text()).slice(0, 300));
  return r.ok;
}

export function codeMail(code, purpose, lang) {
  const zh = lang === "zh", reset = purpose === "reset";
  const title = zh ? (reset ? "重设密码的验证码" : "确认你的邮箱") : (reset ? "Your password reset code" : "Confirm your email");
  const line = zh ? "在 DemoSwap 页面上输入这个验证码，10 分钟内有效：" : "Enter this code on DemoSwap. It works for 10 minutes:";
  const foot = zh ? "不是你本人操作的话，不用管这封邮件。别把验证码告诉任何人。" : "If this wasn't you, you can ignore this email. Never share the code with anyone.";
  return {
    subject: zh ? `${code} 是你的 DemoSwap 验证码` : `${code} is your DemoSwap code`,
    text: `${title}\n\n${line}\n\n${code}\n\n${foot}`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:440px;margin:0 auto;padding:28px 20px;color:#15213B"><h1 style="font-size:22px;margin:0 0 12px">${title}</h1><p style="margin:0 0 18px;line-height:1.5">${line}</p><p style="font-size:34px;font-weight:700;letter-spacing:8px;background:#F4B526;border-radius:10px;padding:16px 0;text-align:center;margin:0 0 18px">${code}</p><p style="margin:0;color:#4B5873;font-size:14px;line-height:1.5">${foot}</p></div>`,
  };
}
export const noteMail = (m) => ({
  subject: `[DemoSwap ${m.topic}] ${m.body.replace(/\s+/g, " ").slice(0, 60)}`,
  text: `${m.body}\n\n— ${m.name || "guest"} ${m.email || ""}`,
  html: `<div style="font-family:system-ui,sans-serif;color:#15213B"><p style="white-space:pre-wrap;line-height:1.5">${esc(m.body)}</p><p style="color:#4B5873">${esc(m.name || "guest")} ${esc(m.email || "")}</p></div>`,
});
