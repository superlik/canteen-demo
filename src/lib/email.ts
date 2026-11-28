import nodemailer from "nodemailer"

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
})

export async function sendVerificationRequest(params: any) {
  const { identifier: email, url } = params
  
  await transporter.sendMail({
    to: email,
    from: process.env.EMAIL_FROM,
    subject: `Sign in to ${process.env.NEXT_PUBLIC_APP_NAME}`,
    text: `Sign in to ${process.env.NEXT_PUBLIC_APP_NAME}\n${url}\n\nThis link expires in 24 hours.`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: system-ui, sans-serif; line-height: 1.6; color: #1f2937;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #16a34a;">Sign in to ${process.env.NEXT_PUBLIC_APP_NAME}</h1>
            <p>Click the button below to sign in:</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="${url}" style="background-color: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Sign in
              </a>
            </p>
            <p style="color: #6b7280; font-size: 14px;">Or copy this link: <a href="${url}">${url}</a></p>
            <p style="color: #6b7280; font-size: 14px;">This link expires in 24 hours.</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
            <p style="color: #9ca3af; font-size: 12px;">If you didn't request this, please ignore this email.</p>
          </div>
        </body>
      </html>
    `,
  })
}