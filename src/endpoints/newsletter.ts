import type { PayloadHandler } from 'payload'
import { z } from 'zod'

// Validation schemas with Zod
const newsletterSubscribeSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

const newsletterVerifySchema = z.object({
  token: z.string().min(1, 'Verification token is required'),
})

const newsletterUnsubscribeSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  token: z.string().optional(),
})
import crypto from 'crypto'

// Generate secure random token
function generateToken(): string {
  return crypto.randomBytes(32).toString('hex')
}

// Subscribe endpoint
export const subscribeHandler: PayloadHandler = async (req) => {
  try {
    const body = await req.json?.().catch(() => ({}))
    
    // Validate input with Zod
    const validationResult = newsletterSubscribeSchema.safeParse(body)
    if (!validationResult.success) {
      return Response.json(
        { 
          error: 'Validation failed',
          details: validationResult.error.format()
        },
        { status: 400 }
      )
    }
    
    const { email } = validationResult.data
    const source = body.source || 'website'
    
    const normalizedEmail = email.toLowerCase().trim()

    // Check if already exists
    const existing = await req.payload.find({
      collection: 'subscribers',
      where: {
        email: {
          equals: normalizedEmail,
        },
      },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      const subscriber = existing.docs[0]
      
      // If already active, return success
      if (subscriber.status === 'active') {
        return Response.json(
          { 
            success: true, 
            message: 'You are already subscribed!',
            alreadySubscribed: true 
          }
        )
      }
      
      // If pending, resend verification
      if (subscriber.status === 'pending') {
        // Generate new token
        const token = generateToken()
        const tokenExpiry = new Date()
        tokenExpiry.setHours(tokenExpiry.getHours() + 24) // 24 hour expiry
        
        await req.payload.update({
          collection: 'subscribers',
          id: subscriber.id,
          data: {
            verificationToken: token,
            verificationTokenExpiry: tokenExpiry.toISOString(),
          },
        })
        
        // Send verification email
        await sendVerificationEmail(req.payload, normalizedEmail, token)
        
        return Response.json(
          { 
            success: true, 
            message: 'Verification email sent. Please check your inbox.',
            requiresVerification: true 
          }
        )
      }
      
      // If unsubscribed, reactivate
      if (subscriber.status === 'unsubscribed') {
        const token = generateToken()
        const tokenExpiry = new Date()
        tokenExpiry.setHours(tokenExpiry.getHours() + 24)
        
        await req.payload.update({
          collection: 'subscribers',
          id: subscriber.id,
          data: {
            status: 'pending',
            verificationToken: token,
            verificationTokenExpiry: tokenExpiry.toISOString(),
            unsubscribedAt: null,
          },
        })
        
        await sendVerificationEmail(req.payload, normalizedEmail, token)
        
        return Response.json(
          { 
            success: true, 
            message: 'Please verify your email to resubscribe.',
            requiresVerification: true 
          }
        )
      }
    }

    // Create new subscriber
    const token = generateToken()
    const tokenExpiry = new Date()
    tokenExpiry.setHours(tokenExpiry.getHours() + 24)

    const subscriber = await req.payload.create({
      collection: 'subscribers',
      data: {
        email: normalizedEmail,
        status: 'pending',
        source,
        verificationToken: token,
        verificationTokenExpiry: tokenExpiry.toISOString(),
        subscribedAt: new Date().toISOString(),
        metadata: {
          ipAddress: (req.headers as any)?.['x-forwarded-for'] || 'unknown',
          userAgent: (req.headers as any)?.['user-agent'],
          referrer: (req.headers as any)?.['referer'],
        },
      },
    })

    // Send verification email
    await sendVerificationEmail(req.payload, normalizedEmail, token)

    return Response.json(
      { 
        success: true, 
        message: 'Please check your email to verify your subscription.',
        requiresVerification: true,
        subscriber: {
          id: subscriber.id,
          email: subscriber.email,
          status: subscriber.status,
        }
      }
    )
  } catch (error) {
    console.error('Newsletter subscribe error:', error)
    return Response.json(
      { error: 'Failed to process subscription' },
      { status: 500 }
    )
  }
}

// Verify email endpoint
export const verifyHandler: PayloadHandler = async (req) => {
  try {
    const { searchParams } = new URL(req.url || '')
    const token = searchParams.get('token')

    // Validate input with Zod
    const validationResult = newsletterVerifySchema.safeParse({ token })
    if (!validationResult.success) {
      return Response.json(
        { 
          error: 'Validation failed',
          details: validationResult.error.format()
        },
        { status: 400 }
      )
    }

    // Find subscriber with this token
    const result = await req.payload.find({
      collection: 'subscribers',
      where: {
        verificationToken: {
          equals: token,
        },
      },
      limit: 1,
    })

    if (result.docs.length === 0) {
      return Response.json(
        { error: 'Invalid or expired verification token' },
        { status: 400 }
      )
    }

    const subscriber = result.docs[0]

    // Check if already verified
    if (subscriber.status === 'active') {
      return Response.json(
        { 
          success: true, 
          message: 'Your email is already verified!',
          alreadyVerified: true 
        }
      )
    }

    // Check token expiry
    if (subscriber.verificationTokenExpiry && new Date(subscriber.verificationTokenExpiry) < new Date()) {
      return Response.json(
        { 
          error: 'Verification token has expired. Please subscribe again.',
          expired: true 
        },
        { status: 400 }
      )
    }

    // Activate subscriber
    await req.payload.update({
      collection: 'subscribers',
      id: subscriber.id,
      data: {
        status: 'active',
        verifiedAt: new Date().toISOString(),
        verificationToken: null,
        verificationTokenExpiry: null,
      },
    })

    return Response.json(
      { 
        success: true, 
        message: 'Your email has been verified! You are now subscribed to our newsletter.',
        subscriber: {
          id: subscriber.id,
          email: subscriber.email,
          status: 'active',
        }
      }
    )
  } catch (error) {
    console.error('Newsletter verify error:', error)
    return Response.json(
      { error: 'Failed to verify email' },
      { status: 500 }
    )
  }
}

// Unsubscribe endpoint
export const unsubscribeHandler: PayloadHandler = async (req) => {
  try {
    const { searchParams } = new URL(req.url || '')
    const email = searchParams.get('email')
    const token = searchParams.get('token')

    if (!email || !token) {
      return Response.json(
        { error: 'Email and token are required' },
        { status: 400 }
      )
    }

    // Find and update subscriber
    const result = await req.payload.find({
      collection: 'subscribers',
      where: {
        email: {
          equals: email.toLowerCase().trim(),
        },
      },
      limit: 1,
    })

    if (result.docs.length === 0) {
      return Response.json(
        { error: 'Subscriber not found' },
        { status: 404 }
      )
    }

    const subscriber = result.docs[0]

    // Update to unsubscribed
    await req.payload.update({
      collection: 'subscribers',
      id: subscriber.id,
      data: {
        status: 'unsubscribed',
        unsubscribedAt: new Date().toISOString(),
      },
    })

    return Response.json(
      { 
        success: true, 
        message: 'You have been unsubscribed successfully.',
        unsubscribed: true 
      }
    )
  } catch (error) {
    console.error('Newsletter unsubscribe error:', error)
    return Response.json(
      { error: 'Failed to process unsubscription' },
      { status: 500 }
    )
  }
}

// Helper function to send verification email
interface EmailSettingsData {
  provider?: 'resend' | 'sendgrid' | 'mailgun' | 'smtp'
  from?: {
    email?: string
    name?: string
  }
  templates?: {
    confirmationSubject?: string
    confirmationTemplate?: string
  }
}

async function sendVerificationEmail(payload: any, email: string, token: string): Promise<void> {
  try {
    const siteUrl = process.env.PAYLOAD_PUBLIC_FRONTEND_URL || 'http://localhost:4321'
    const verificationUrl = `${siteUrl}/verify-email?token=${token}`
    
    // Try to get email settings
    let emailSettings: EmailSettingsData = {}
    try {
      const settings = await payload.findGlobal({
        slug: 'email-settings',
        depth: 1,
      })
      emailSettings = settings as EmailSettingsData
    } catch (error) {
      console.warn('Could not fetch email settings, using defaults')
    }
    
    const fromEmail = emailSettings.from?.email || 'hello@beyondit.blog'
    const fromName = emailSettings.from?.name || 'Beyond IT'
    const subject = emailSettings.templates?.confirmationSubject || 'Verify your newsletter subscription'
    
    // Create email HTML
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${subject}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #0a0a0a; color: white; padding: 20px; text-align: center; border-radius: 8px; margin-bottom: 30px; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 8px; }
          .button { display: inline-block; background: #0a0a0a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; margin-top: 20px; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Beyond IT</h1>
          <p>Technology insights & development expertise</p>
        </div>
        <div class="content">
          <h2>Hi there!</h2>
          <p>Thank you for subscribing to the Beyond IT newsletter.</p>
          <p>Please verify your email address by clicking the button below:</p>
          <p>
            <a href="${verificationUrl}" class="button">Verify Email Address</a>
          </p>
          <p>This verification link will expire in 24 hours.</p>
          <p>If you didn't subscribe to our newsletter, you can safely ignore this email.</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Beyond IT. All rights reserved.</p>
          <p>This email was sent to ${email} from Beyond IT newsletter.</p>
        </div>
      </body>
      </html>
    `
    
    // Check if we should send real email or log to console
    if (process.env.NODE_ENV === 'production' && emailSettings.provider) {
      // In production with email provider configured, send real email
      const resendApiKey = process.env.RESEND_API_KEY
      if (emailSettings.provider === 'resend' && resendApiKey) {
        // Use Resend directly
        const { Resend } = await import('resend')
        const resend = new Resend(resendApiKey)
        
        await resend.emails.send({
          from: `${fromName} <${fromEmail}>`,
          to: email,
          subject,
          html,
          text: `Hi there! Thank you for subscribing to the Beyond IT newsletter. Please verify your email address by clicking: ${verificationUrl} This link expires in 24 hours. If you didn't subscribe, you can ignore this email.`,
        })
        
        console.log(`Verification email sent to ${email}`)
      } else {
        // Log in development or if no provider configured
        console.log('\n' + '='.repeat(60))
        console.log('📧 VERIFICATION EMAIL (DEV MODE)')
        console.log('='.repeat(60))
        console.log(`To: ${email}`)
        console.log(`Subject: ${subject}`)
        console.log(`Verification URL: ${verificationUrl}`)
        console.log('='.repeat(60) + '\n')
      }
    } else {
      // Development mode - log to console
      console.log('\n' + '='.repeat(60))
      console.log('📧 VERIFICATION EMAIL (DEV MODE)')
      console.log('='.repeat(60))
      console.log(`To: ${email}`)
      console.log(`Subject: ${subject}`)
      console.log(`Verification URL: ${verificationUrl}`)
      console.log('='.repeat(60) + '\n')
    }
  } catch (error) {
    console.error('Failed to send verification email:', error)
    // Don't throw - allow subscription to continue even if email fails
  }
}

// Export all handlers
export default {
  subscribe: subscribeHandler,
  verify: verifyHandler,
  unsubscribe: unsubscribeHandler,
}
