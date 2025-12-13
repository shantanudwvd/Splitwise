const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses')
const env = require('../config/env')
const logger = require('../config/logger')

const sesClient = new SESClient({
  region: env.awsRegion,
  credentials: env.awsAccessKeyId && env.awsSecretAccessKey
    ? {
        accessKeyId: env.awsAccessKeyId,
        secretAccessKey: env.awsSecretAccessKey,
      }
    : undefined,
})

const getInvitationEmailHtml = (inviteCode, groupName, inviterName) => {
  const inviteUrl = `${env.frontendUrl}/invite/${inviteCode}`
  const expirationDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invitation to Join ${groupName}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; background-color: #ffffff; color: #000000;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #ffffff;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; border: 2px solid #000000; background-color: #ffffff;">
          <!-- Header -->
          <tr>
            <td style="padding: 30px; border-bottom: 2px solid #000000;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 12px; height: 12px; background-color: #FF4F00;"></div>
                <span style="font-size: 20px; font-weight: 700; letter-spacing: -0.02em; color: #000000;">SPLITWISE</span>
              </div>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h1 style="margin: 0 0 20px 0; font-size: 32px; font-weight: 700; line-height: 1.2; letter-spacing: -0.02em; color: #000000; text-align: left;">
                YOU'RE INVITED
              </h1>
              
              <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #000000; text-align: left;">
                <strong style="font-weight: 700;">${inviterName}</strong> has invited you to join the expense group <strong style="font-weight: 700;">${groupName}</strong> on Splitwise.
              </p>
              
              <p style="margin: 0 0 32px 0; font-size: 16px; line-height: 1.6; color: #000000; text-align: left;">
                Click the button below to accept the invitation and start managing shared expenses together.
              </p>
              
              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="left">
                    <a href="${inviteUrl}" style="display: inline-block; padding: 16px 32px; background-color: #FF4F00; color: #ffffff; text-decoration: none; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; border: 2px solid #000000;">
                      ACCEPT INVITATION
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 32px 0 0 0; font-size: 12px; line-height: 1.6; color: #000000; text-align: left;">
                Or copy and paste this link into your browser:<br>
                <a href="${inviteUrl}" style="color: #000000; text-decoration: underline;">${inviteUrl}</a>
              </p>
              
              <p style="margin: 24px 0 0 0; font-size: 11px; line-height: 1.6; color: #666666; text-align: left;">
                This invitation expires on ${expirationDate}. If you didn't expect this invitation, you can safely ignore this email.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 20px 30px; border-top: 2px solid #000000; background-color: #ffffff;">
              <p style="margin: 0; font-size: 11px; color: #666666; text-align: left;">
                Splitwise — Split expenses with precision
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim()
}

const getInvitationEmailText = (inviteCode, groupName, inviterName) => {
  const inviteUrl = `${env.frontendUrl}/invite/${inviteCode}`
  const expirationDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()

  return `
YOU'RE INVITED

${inviterName} has invited you to join the expense group "${groupName}" on Splitwise.

Click the link below to accept the invitation and start managing shared expenses together:

${inviteUrl}

This invitation expires on ${expirationDate}. If you didn't expect this invitation, you can safely ignore this email.

Splitwise — Split expenses with precision
  `.trim()
}

const sendInvitationEmail = async (email, inviteCode, groupName, inviterName) => {
  if (!env.awsAccessKeyId || !env.awsSecretAccessKey) {
    logger.warn('AWS SES credentials not configured. Email sending skipped.', { email, inviteCode })
    return { success: false, error: 'Email service not configured' }
  }

  try {
    const params = {
      Source: env.emailFrom,
      Destination: {
        ToAddresses: [email],
      },
      Message: {
        Subject: {
          Data: `You're invited to join ${groupName} on Splitwise`,
          Charset: 'UTF-8',
        },
        Body: {
          Html: {
            Data: getInvitationEmailHtml(inviteCode, groupName, inviterName),
            Charset: 'UTF-8',
          },
          Text: {
            Data: getInvitationEmailText(inviteCode, groupName, inviterName),
            Charset: 'UTF-8',
          },
        },
      },
    }

    const command = new SendEmailCommand(params)
    const response = await sesClient.send(command)

    logger.info('Invitation email sent', {
      email,
      messageId: response.MessageId,
      inviteCode,
      groupName,
    })

    return { success: true, messageId: response.MessageId }
  } catch (error) {
    logger.error('Failed to send invitation email', {
      error: error.message,
      email,
      inviteCode,
      groupName,
    })

    return {
      success: false,
      error: error.message || 'Failed to send email',
    }
  }
}

module.exports = {
  sendInvitationEmail,
}

