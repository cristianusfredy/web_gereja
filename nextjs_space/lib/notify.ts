export async function sendAdminNotification(params: {
  notificationId?: string
  subject: string
  htmlBody: string
  replyTo?: string
}): Promise<void> {
  try {
    const appUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const hostname = (() => { try { return new URL(appUrl).hostname } catch { return 'mail.abacusai.app' } })()
    const appName = hostname.split('.')[0] || 'Gereja'
    const res = await fetch('https://apps.abacus.ai/api/sendNotificationEmail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deployment_token: process.env.ABACUSAI_API_KEY,
        app_id: process.env.WEB_APP_ID,
        notification_id: params.notificationId,
        subject: params.subject,
        body: params.htmlBody,
        is_html: true,
        recipient_email: 'cristianusfredy69@gmail.com',
        reply_to: params.replyTo,
        sender_email: `noreply@${hostname}`,
        sender_alias: 'Gereja St. Fransiskus Xaverius',
      }),
    })
    const result = await res.json().catch(() => ({}))
    if (!result?.success && !result?.notification_disabled) {
      console.error('Notifikasi gagal:', result?.message)
    }
  } catch (e) {
    console.error('Gagal mengirim notifikasi:', e)
  }
}
