interface ResetPasswordEmailProps {
	userName: string;
	resetUrl: string;
	expiryMinutes: number;
}

export function generateResetPasswordEmail({
	userName,
	resetUrl,
	expiryMinutes,
}: ResetPasswordEmailProps): string {
	return `
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Passwort zurücksetzen</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background-color: #f5f7fa;
      color: #333;
    }
    .email-container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #ffffff;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    .email-header {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      padding: 40px 30px;
      text-align: center;
    }
    .logo {
      font-size: 32px;
      font-weight: bold;
      color: #ffffff;
      margin: 0;
      letter-spacing: -0.5px;
    }
    .email-body {
      padding: 40px 30px;
    }
    .greeting {
      font-size: 24px;
      font-weight: 600;
      margin: 0 0 20px 0;
      color: #1f2937;
    }
    .content {
      font-size: 16px;
      line-height: 1.6;
      color: #4b5563;
      margin: 0 0 30px 0;
    }
    .cta-button {
      display: inline-block;
      padding: 16px 40px;
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: #ffffff;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 600;
      font-size: 16px;
      text-align: center;
      transition: transform 0.2s;
    }
    .cta-button:hover {
      transform: translateY(-2px);
    }
    .button-container {
      text-align: center;
      margin: 30px 0;
    }
    .alternative-link {
      margin-top: 30px;
      padding: 20px;
      background-color: #f9fafb;
      border-radius: 8px;
    }
    .alternative-link p {
      font-size: 14px;
      color: #6b7280;
      margin: 0 0 10px 0;
    }
    .url-text {
      word-break: break-all;
      font-size: 12px;
      color: #3b82f6;
      font-family: monospace;
    }
    .expiry-notice {
      margin-top: 30px;
      padding: 16px;
      background-color: #fef3c7;
      border-left: 4px solid #f59e0b;
      border-radius: 4px;
    }
    .expiry-notice p {
      margin: 0;
      font-size: 14px;
      color: #92400e;
    }
    .email-footer {
      padding: 30px;
      background-color: #f9fafb;
      border-top: 1px solid #e5e7eb;
      text-align: center;
    }
    .footer-text {
      font-size: 14px;
      color: #6b7280;
      margin: 0 0 10px 0;
    }
    .security-notice {
      margin-top: 30px;
      padding: 20px;
      background-color: #fef2f2;
      border-radius: 8px;
      border-left: 4px solid #ef4444;
    }
    .security-notice p {
      font-size: 14px;
      color: #991b1b;
      margin: 0;
    }
    @media only screen and (max-width: 600px) {
      .email-container {
        margin: 20px;
        border-radius: 8px;
      }
      .email-header,
      .email-body {
        padding: 30px 20px;
      }
      .greeting {
        font-size: 20px;
      }
      .cta-button {
        display: block;
        padding: 14px 30px;
      }
    }
  </style>
</head>
<body>
  <div class="email-container">
    <!-- Header -->
    <div class="email-header">
      <h1 class="logo">Agentic Starter</h1>
    </div>

    <!-- Body -->
    <div class="email-body">
      <h2 class="greeting">Hallo ${userName || "dort"},</h2>

      <p class="content">
        Sie haben eine Anfrage zum Zurücksetzen Ihres Passworts gestellt.
        Klicken Sie auf den unteren Button, um ein neues Passwort festzulegen.
      </p>

      <div class="button-container">
        <a href="${resetUrl}" class="cta-button">Passwort zurücksetzen</a>
      </div>

      <!-- Expiry Notice -->
      <div class="expiry-notice">
        <p>
          ⏰ <strong>Wichtig:</strong> Dieser Link ist nur für ${expiryMinutes} Minuten gültig.
        </p>
      </div>

      <!-- Alternative Link -->
      <div class="alternative-link">
        <p>Falls der Button nicht funktioniert, kopieren Sie diesen Link in Ihren Browser:</p>
        <div class="url-text">${resetUrl}</div>
      </div>

      <!-- Security Notice -->
      <div class="security-notice">
        <p>
          <strong>🔒 Sicherheitshinweis:</strong> Falls Sie diese Anfrage nicht gestellt haben,
          ignorieren Sie diese E-Mail. Ihr Passwort bleibt unverändert und sicher.
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div class="email-footer">
      <p class="footer-text">
        Dies ist eine automatisch generierte E-Mail von Agentic Starter.
      </p>
      <p class="footer-text">
        © ${new Date().getFullYear()} Agentic Starter. Alle Rechte vorbehalten.
      </p>
      <p class="footer-text" style="margin-top: 20px; font-size: 12px;">
        Full-stack starter template
      </p>
    </div>
  </div>
</body>
</html>
  `;
}
