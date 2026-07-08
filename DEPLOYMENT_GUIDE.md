# GraphicPro SaaS - Deployment Guide

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (recommended: Neon, Supabase, or Railway)
- Paystack account for payments
- Google OAuth credentials (optional)
- Resend account for emails (optional)

## Environment Variables Setup

Copy `.env.example` to `.env` and configure the following:

### 1. Database Configuration

```bash
DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=verify-full
```

**Neon Database:**
- Sign up at https://neon.tech
- Create a new project
- Copy the connection string from the dashboard
- Make sure to use `sslmode=verify-full` for security

### 2. Authentication

```bash
BETTER_AUTH_SECRET=your-secret-key-here
```

Generate a secure secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Google OAuth (Optional):**
- Go to https://console.cloud.google.com
- Create a new project or select existing
- Enable Google+ API
- Create OAuth 2.0 credentials
- Add authorized redirect URIs:
  - `http://localhost:3000/api/auth/callback/google` (development)
  - `https://yourdomain.com/api/auth/callback/google` (production)
- Copy Client ID and Client Secret

```bash
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### 3. Payment Configuration (Paystack)

```bash
PAYSTACK_SECRET_KEY=sk_live_xxx
PAYSTACK_PUBLIC_KEY=pk_live_xxx
```

- Sign up at https://paystack.com
- Navigate to Settings > API Keys & Webhooks
- Copy your Live Secret Key and Public Key
- For testing, use Test keys (sk_test_xxx, pk_test_xxx)

**Webhook Setup:**
- In Paystack dashboard, go to Settings > Webhooks
- Add webhook URL: `https://yourdomain.com/api/webhooks/paystack`
- Select events: `charge.success`, `subscription.create`, `subscription.disable`

### 4. Application URL

```bash
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

Use `http://localhost:3000` for local development.

### 5. Email Configuration (Resend)

```bash
RESEND_API_KEY=re_xxx
EMAIL_FROM=noreply@yourdomain.com
```

- Sign up at https://resend.com
- Create an API key
- Verify your domain for production emails

### 6. Storage Configuration

```bash
STORAGE_PROVIDER=public
```

For local/simple deployments, use `public` (stores files in `/public/uploads`).

For production with large files, consider UploadThing:
- Sign up at https://uploadthing.com
- Create a new app
- Add credentials:

```bash
STORAGE_PROVIDER=uploadthing
UPLOADTHING_SECRET=your-uploadthing-secret
UPLOADTHING_TOKEN=your-uploadthing-token
```

## Database Setup

### 1. Push Database Schema

```bash
pnpm install
pnpm drizzle-kit push
```

### 2. Seed Initial Data (Optional)

```bash
pnpm seed
```

This creates:
- Test business account
- Sample materials (banners, flyers, business cards)
- Material sizes
- Finishing options

## Local Development

```bash
# Install dependencies
pnpm install

# Run database migrations
pnpm drizzle-kit push

# Seed database (optional)
pnpm seed

# Start development server
pnpm dev
```

Visit http://localhost:3000

## Production Deployment

### Vercel (Recommended)

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy to Vercel:**
   - Go to https://vercel.com
   - Import your GitHub repository
   - Add all environment variables from `.env`
   - Deploy

3. **Post-Deployment:**
   - Update `NEXT_PUBLIC_APP_URL` to your Vercel URL
   - Update Paystack webhook URL
   - Update Google OAuth redirect URIs
   - Redeploy

### Other Platforms

**Railway:**
- Connect GitHub repository
- Add environment variables
- Deploy

**Netlify:**
- Connect GitHub repository
- Set build command: `pnpm build`
- Set publish directory: `.next`
- Add environment variables

**DigitalOcean App Platform:**
- Connect GitHub repository
- Configure build and run commands
- Add environment variables

## Post-Deployment Checklist

- [ ] Database schema pushed successfully
- [ ] Environment variables configured
- [ ] Google OAuth working (if enabled)
- [ ] Paystack payments working
- [ ] Paystack webhooks receiving events
- [ ] Email sending working (test with user signup)
- [ ] File uploads working
- [ ] Test business registration
- [ ] Test order creation
- [ ] Test payment flow
- [ ] Test order tracking

## Security Considerations

1. **Never commit `.env` file** - It's in `.gitignore`
2. **Use strong secrets** - Generate random values for `BETTER_AUTH_SECRET`
3. **Enable SSL** - Always use HTTPS in production
4. **Rotate keys regularly** - Update API keys periodically
5. **Use Paystack Live keys** - Only in production, test keys for development
6. **Validate webhooks** - Paystack webhook signature validation is implemented

## Troubleshooting

### Database Connection Issues

```bash
# Test database connection
pnpm drizzle-kit studio
```

### Authentication Issues

- Check `BETTER_AUTH_SECRET` is set
- Verify Google OAuth credentials
- Check redirect URIs match exactly

### Payment Issues

- Verify Paystack keys are correct
- Check webhook URL is publicly accessible
- Review Paystack dashboard for failed transactions

### Build Errors

```bash
# Clear cache and rebuild
rm -rf .next node_modules
pnpm install
pnpm build
```

## Support

For issues or questions:
- Review the API_REFERENCE.md
- Check the README.md
- Review the codebase documentation

## Scaling Considerations

### Database
- Use connection pooling (already configured for Neon)
- Add database indexes for frequently queried fields
- Consider read replicas for heavy traffic

### File Storage
- Switch to UploadThing or S3 for production
- Implement CDN for static assets

### Caching
- Add Redis for session management
- Implement rate limiting
- Cache frequently accessed data

### Monitoring
- Add error tracking (Sentry)
- Set up uptime monitoring
- Monitor database performance
- Track payment success rates
