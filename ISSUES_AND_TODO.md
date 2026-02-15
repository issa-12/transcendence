# Known Issues & TODO List

## 🐛 Issues Fixed

### ✅ Issue 1: Create Post Not Working
**Status**: FIXED
**Problem**: Posts table had missing columns (`likes_count`, `comments_count`) and entity mappings didn't match database snake_case naming.
**Solution**: 
- Added missing columns to database
- Fixed entity mappings in `post.entity.ts`, `post-like.entity.ts`, `comment.entity.ts` to use snake_case column names
- Restarted backend successfully

## 🚧 Features Not Yet Implemented

### ❌ Issue 2: Google OAuth Not Working
**Status**: NOT IMPLEMENTED
**Current State**: 
- UI buttons exist in login/signup pages
- No backend implementation
- No Google OAuth strategy configured
- No environment variables for Google credentials

**To Implement**:
1. Install Passport Google OAuth package: `@nestjs/passport passport-google-oauth20`
2. Create Google OAuth Strategy in backend
3. Add Google OAuth routes (`/auth/google`, `/auth/google/callback`)
4. Configure Google Cloud Console OAuth credentials
5. Add environment variables:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `GOOGLE_CALLBACK_URL`
6. Create/link user accounts with Google profile
7. Handle OAuth flow in frontend

**Priority**: Medium (OAuth is mentioned in requirements but not critical for MVP)

---

### ❌ Issue 3: Email Verification Not Working
**Status**: NOT IMPLEMENTED
**Current State**:
- Users can sign up with email/password
- No email verification sent
- No email service configured
- Users are immediately active after signup

**To Implement**:
1. Install email service package: `@nestjs-modules/mailer nodemailer`
2. Add email template for verification
3. Generate verification tokens
4. Create verification endpoints:
   - `POST /auth/send-verification` - Resend verification email
   - `GET /auth/verify-email/:token` - Verify email token
5. Add `isEmailVerified` field to users table
6. Configure SMTP service (SendGrid, Mailgun, or Gmail)
7. Add environment variables:
   - `SMTP_HOST`
   - `SMTP_PORT`
   - `SMTP_USER`
   - `SMTP_PASSWORD`
   - `FROM_EMAIL`
8. Update signup flow to send verification email
9. Optionally restrict features until verified

**Priority**: Medium (mentioned in requirements as 2FA support, but email verification is separate)

---

### ❌ Issue 4: Two-Factor Authentication (2FA)
**Status**: NOT IMPLEMENTED
**Current State**: No 2FA implementation

**To Implement**:
1. Install packages: `otplib qrcode`
2. Add 2FA fields to users table:
   - `twoFactorSecret`
   - `twoFactorEnabled`
3. Create 2FA endpoints:
   - `POST /auth/2fa/generate` - Generate QR code
   - `POST /auth/2fa/enable` - Enable 2FA with verification
   - `POST /auth/2fa/disable` - Disable 2FA
   - `POST /auth/2fa/verify` - Verify 2FA code during login
4. Update login flow to check for 2FA
5. Create frontend 2FA setup page
6. Create frontend 2FA verification modal

**Priority**: Medium (mentioned in requirements)

---

## 📝 Summary

**Working Features** (7/13):
1. ✅ User Authentication (Email + Password)
2. ✅ Books Management
3. ✅ User-Book Relationships
4. ✅ Custom Shelves
5. ✅ Community Posts with Like/Comment
6. ✅ Post Detail Page with Comments Thread
7. ✅ Friendships/Follow System with Suggestions

**Not Implemented** (from original requirements):
- Google OAuth Sign-in
- Email Verification
- Two-Factor Authentication (2FA)
- Post Detail Page with Comments
- Friendships
- Activity Feed
- Global Search
- Reading Goals & Streaks
- AI Content Moderation
- Notifications
- Multi-language Support

**Recommendation**: 
These authentication enhancements (Google OAuth, Email Verification, 2FA) can be implemented later. For now, the basic email/password authentication is working fine. We can continue building core features and come back to these security enhancements.

Would you like to:
1. Continue with core features (Post Detail with Comments, Friendships, etc.)
2. Implement Google OAuth now
3. Implement Email Verification now
4. Skip these for now and focus on completing the main social features
