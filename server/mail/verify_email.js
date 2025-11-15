
const transporterServer = require("./transporter.js");



// verifyMail
exports.verifyMail = async (req, res, next) => {
    try {
        const { name, email, verification_link } = req; // Get from req.body, not req
        
        // Validate inputs
        if (!name || !email) {
            return 'Name and Email are required'
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return 'Invalid email format';
        }

        // Get transporter (fix: call the function)
        const transporter = transporterServer.transporter();

        // Send email
        const info = await transporter.sendMail({
            from: `"BusPlatform" <${process.env.SMTP_EMAIL}>`,
            to: email,
            subject: `Verify your email 🔐`,
            html: getEmailTemplate(name, verification_link),
        });

        console.log("✅ Verification Email sent successfully:", info.messageId);
        return info.messageId;

    } catch (error) {
        console.error("❌ Error sending OTP email:", error);
        return false;
    }
};



// OTP Email Template
const getEmailTemplate = (name, verification_link) => {
    return `
<!-- verify-email.html -->
<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>Verify your email</title>
    </head>
    <body style="margin:0;padding:0;font-family:Arial, Helvetica, sans-serif;background:#f4f6f8;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:8px;box-shadow:0 2px 6px rgba(0,0,0,0.06);overflow:hidden;">

            <tr>
                <td style="padding:24px 28px 16px 28px;color:#1f2937;">
                <p style="margin:0 0 12px 0;font-size:15px;">Hi <strong>${name}</strong>,</p>
                <p style="margin:0 0 18px 0;font-size:15px;color:#374151;">
                    Thanks for creating an account. Please verify your email address by clicking the button below.
                </p>

                <!-- Button -->
                <div style="text-align:center;margin:20px 0;">
                    <a href="${verification_link}" style="display:inline-block;padding:12px 22px;background:#0b70ff;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;font-size:15px;">
                    Verify your email
                    </a>
                </div>

                <p style="margin:0 0 12px 0;font-size:13px;color:#6b7280;">
                    If the button doesn't work, copy and paste the following link into your browser:
                </p>
                <p style="word-break:break-all;font-size:13px;color:#0b70ff;margin:6px 0 0 0;">
                    <a href="${verification_link}" style="color:#0b70ff;text-decoration:underline;">${verification_link}</a>
                </p>

                </td>
            </tr>

            <tr>
                <td style="padding:14px 28px 20px 28px;text-align:center;font-size:12px;color:#9ca3af;background:#fbfdff;">
                    <p style="margin:0;">If you didn't create an account, you can safely ignore this email.</p>
                    <p style="margin:6px 0 0 0;">© <span id="year">2025</span> Bus Platform</p>
                </td>
            </tr>
        </table>
    </body>
</html>
    `;
};