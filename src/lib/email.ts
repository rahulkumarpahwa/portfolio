const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY;
const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN;
const MAILGUN_FROM_EMAIL = process.env.MAILGUN_FROM_EMAIL;

if (!MAILGUN_API_KEY) {
  throw new Error('MAILGUN_API_KEY environment variable is not set');
}
if (!MAILGUN_DOMAIN) {
  throw new Error('MAILGUN_DOMAIN environment variable is not set');
}
if (!MAILGUN_FROM_EMAIL) {
  throw new Error('MAILGUN_FROM_EMAIL environment variable is not set');
}

const MAILGUN_API_URL = `https://api.mailgun.net/v3/${MAILGUN_DOMAIN}/messages`;

interface SendOTPEmailParams {
  to: string;
  otp: string;
  name: string;
  expiresInMinutes: number;
}

interface EmailResult {
  success: boolean;
  error?: string;
}

/**
 * Send an OTP verification email via Mailgun HTTP API.
 * Uses Basic Auth with api key (credentials kept server-side only).
 * Includes HTML and plain-text alternatives.
 * Never logs sensitive email content or OTP values.
 */
export async function sendOTPEmail({
  to,
  otp,
  name,
  expiresInMinutes = 5,
}: SendOTPEmailParams): Promise<EmailResult> {
  try {
    const formData = new FormData();
    formData.append('from', MAILGUN_FROM_EMAIL!);
    formData.append('to', to);
    formData.append('subject', 'Your Portfolio Video Verification Code');
    formData.append('text', emailPlainText({ name, otp, expiresInMinutes }));
    formData.append('html', emailHTML({ name, otp, expiresInMinutes }));

    const response = await fetch(MAILGUN_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`api:${MAILGUN_API_KEY}`).toString('base64')}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      console.error('Mailgun API error:', response.status, errorText);
      return {
        success: false,
        error: 'Failed to send verification email. Please try again later.',
      };
    }

    return { success: true };
  } catch (err) {
    // Log operational error without exposing OTP or credentials
    console.error('Mailgun request error:', err instanceof Error ? err.message : 'Unknown error');
    return {
      success: false,
      error: 'Failed to send verification email. Please try again later.',
    };
  }
}

interface EmailTemplateParams {
  name: string;
  otp: string;
  expiresInMinutes: number;
}

/**
 * Plain-text email template.
 */
function emailPlainText({ name, otp, expiresInMinutes }: EmailTemplateParams): string {
  return `Hello ${name},

Your verification code for accessing Rahul Kumar Pahwa's portfolio presentation is:

${otp}

This code expires in ${expiresInMinutes} minutes.

If you did not request this code, you can safely ignore this email.

Regards,
Rahul Kumar Pahwa
`;
}

/**
 * HTML email template.
 */
function emailHTML({ name, otp, expiresInMinutes }: EmailTemplateParams): string {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Your Portfolio Video Verification Code</title>
  </head>
  <body style="font-family: ui-sans-serif, system-ui, sans-serif; line-height: 1.6; color: #1a1a1a; margin: 0; padding: 0;">
    <table role="presentation" width="100%" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
      <tr>
        <td align="center" style="padding: 0 0 32px 0;">
          <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #1a1a1a;">rkp.</h1>
        </td>
      </tr>
      <tr>
        <td style="padding: 0 0 24px 0;">
          <p style="margin: 0; font-size: 16px; color: #1a1a1a;">Hello ${name},</p>
        </td>
      </tr>
      <tr>
        <td style="padding: 0 0 24px 0;">
          <p style="margin: 0; font-size: 16px; color: #1a1a1a;">
            Your verification code for accessing Rahul Kumar Pahwa's portfolio presentation is:
          </p>
        </td>
      </tr>
      <tr>
        <td align="center" style="padding: 0 0 24px 0;">
          <table role="presentation" style="background: #f5f1e4; border: 1px solid #d4d4d4;">
            <tr>
              <td style="padding: 16px 32px;">
                <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; font-family: ui-monospace, SFMono-Regular, monospace; color: #1a1a1a;">${otp}</span>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding: 0 0 16px 0;">
          <p style="margin: 0; font-size: 14px; color: #1a1a1a;">This code expires in <strong>${expiresInMinutes} minutes</strong>.</p>
        </td>
      </tr>
      <tr>
        <td style="padding: 0 0 32px 0;">
          <p style="margin: 0; font-size: 14px; color: #555555;">
            If you did not request this code, you can safely ignore this email.
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding: 0 0 0 0; border-top: 1px solid #e5e5e5;">
          <p style="margin: 0; padding-top: 16px; font-size: 14px; color: #1a1a1a;">
            Regards,<br />
            Rahul Kumar Pahwa
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
