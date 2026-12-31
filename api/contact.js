import { Resend } from "resend";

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
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return sendJson(res, 400, { error: "Please check the form fields." });
  }

  try {
    if (!process.env.RESEND_API_KEY || !process.env.TO_EMAIL)
      return sendJson(res, 503, { error: "Email unavailable" });
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.FROM_EMAIL || "RM-Portfolio <onboarding@resend.dev>",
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

    return sendJson(res, 200, { ok: true });
  } catch (err) {
    return sendJson(res, 500, { error: "Email failed to send." });
  }
}
