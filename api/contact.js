import { Resend } from "resend";
import { createRequire } from "node:module";

const { options } = createRequire(import.meta.url)("../assets/profile.json");

function confirmation(name, service) {
  // Keep free-form inquiry content out of mail sent to third parties.
  const first = name.split(/\s+/)[0];
  const greeting = /^[\p{L}\p{M}’'-]{1,40}$/u.test(first) ? `Hi ${first},` : "Hi there,";
  const topic = options.includes(service) ? ` about ${service}` : "";
  const body = `I’ve received your inquiry${topic}. I’ll get back to you within 24–48 hours.`;
  const subject = "Thanks for reaching out!";
  return {
    subject,
    text: `${greeting}\n\n${subject} ${body}\n\nBest regards,\nRafael Mercado\nFull-Stack Developer | SEO | GoHighLevel\nhttps://www.workwithraf.fyi/`,
    html: `<div style="max-width:540px;margin:auto;padding:32px;background:#faf6ee;color:#392f29;font:18px/1.6 Georgia,serif;border-top:4px solid #681f29">
      <div style="color:#681f29;letter-spacing:2px">RM</div>
      <h1 style="font-size:30px;font-weight:normal;color:#681f29">${subject}</h1>
      <p>${greeting}</p>
      <p>${body.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</p>
      <p>Best regards,<br>Rafael Mercado</p>
      <div style="border-top:1px solid #d7c6ad;padding-top:14px;font-size:15px">
        Full-Stack Developer | SEO | GoHighLevel<br>
        <a style="color:#681f29" href="https://www.workwithraf.fyi/">www.workwithraf.fyi</a>
      </div>
    </div>`,
  };
}

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  let data;
  try {
    data = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  } catch {
    return sendJson(res, 400, { error: "Invalid JSON" });
  }

  const field = (key) =>
    typeof data?.[key] === "string" ? data[key].trim() : "";
  const name = field("name");
  const email = field("email");
  const service = field("service");
  const message = field("message");

  // honeypot (optional)
  if (data?.company) {
    return sendJson(res, 200, { ok: true });
  }

  if (!name || !email || !service || !message) {
    return sendJson(res, 400, { error: "All fields are required." });
  }
  if (
    name.length > 100 ||
    email.length > 250 ||
    message.length > 5000 ||
    service.length > 100 ||
    /[\r\n]/.test(service) ||
    !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)
  ) {
    return sendJson(res, 400, { error: "Please check the form fields." });
  }

  try {
    if (!process.env.RESEND_API_KEY || !process.env.TO_EMAIL)
      return sendJson(res, 503, { error: "Email unavailable" });
    const resend = new Resend(process.env.RESEND_API_KEY);
    const from = process.env.FROM_EMAIL || "RM-Portfolio <onboarding@resend.dev>";
    const { error } = await resend.emails.send({
      from,
      to: process.env.TO_EMAIL,
      replyTo: email,
      subject: `New Inquiry — ${service}`,
      text:
        `Name: ${name}\n` +
        `Email: ${email}\n` +
        `Service: ${service}\n\n` +
        `Message:\n${message}\n`,
    });
    if (error) throw error;

    // The inquiry is already accepted. A failed receipt must not invite a retry.
    try {
      const receipt = await resend.emails.send(
        { from, to: email, ...confirmation(name, service) },
        { signal: AbortSignal.timeout(5000) },
      );
      if (receipt.error) throw receipt.error;
    } catch (err) {
      console.error("Inquiry confirmation failed", err?.name, err?.statusCode);
    }

    return sendJson(res, 200, { ok: true });
  } catch (err) {
    return sendJson(res, 500, { error: "Email failed to send." });
  }
}
