export const mailConfig = {
  enabled: process.env.EMAIL_ENABLED === 'true',
  from: process.env.EMAIL_FROM || 'Trigger Contábil <onboarding@resend.dev>',
  resendApiKey: process.env.RESEND_API_KEY || ''
};