import nodemailer from 'nodemailer';

export const sendLeadAlertEmail = async (leadDetails, userEmail) => {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER, // Yeh tumhara admin email (.env se aayega)
                pass: process.env.EMAIL_PASS  // Yeh tumhara app password (.env se aayega)
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail, // 🎯 Notification seedha us user ko jayega jiska widget hai
            subject: '🚀 New Lead Captured by AURA!',
            html: `
                <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px; max-width: 600px; margin: auto;">
                    <h2 style="color: #4F46E5; text-align: center;">🎯 New Lead Acquired!</h2>
                    <p style="font-size: 16px; color: #333;">AURA just captured a new lead from your website widget.</p>
                    <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; margin-top: 20px;">
                        <p style="margin: 5px 0; font-size: 15px;"><strong>📞 Contact Info:</strong> <span style="color: #4F46E5; font-weight: bold;">${leadDetails.contactInfo}</span></p>
                        <p style="margin: 5px 0; font-size: 15px;"><strong>💬 User Message:</strong> <i>"${leadDetails.message}"</i></p>
                        <p style="margin: 5px 0; font-size: 15px;"><strong>🕒 Time:</strong> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
                    </div>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;"/>
                    <p style="font-size: 12px; color: #888; text-align: center;">Powered by AURA AI</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ Lead alert email sent successfully to ${userEmail}!`);
    } catch (error) {
        console.error("❌ Email sending failed:", error.message);
    }
};