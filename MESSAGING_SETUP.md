# WhatsApp and Email Messaging Setup Guide

This guide will help you configure real WhatsApp and email messaging for the Medical Assistant application.

## Current Status

The application currently uses **mock implementations** that simulate sending messages but don't actually deliver them. You'll see "Mock Sent" status in the UI.

## Email Setup (Gmail)

### 1. Enable 2-Factor Authentication
1. Go to your Google Account settings
2. Enable 2-Step Verification

### 2. Generate App Password
1. Go to [Google App Passwords](https://myaccount.google.com/apppasswords)
2. Select "Mail" and "Other (custom name)"
3. Enter "Medical Assistant" as the name
4. Copy the generated 16-character password

### 3. Update .env file
Replace the placeholder values in your `.env` file:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-character-app-password
EMAIL_FROM=your-email@gmail.com
```

## WhatsApp Setup (Twilio)

### 1. Create Twilio Account
1. Sign up at [Twilio](https://www.twilio.com/)
2. Verify your account and phone number

### 2. Get WhatsApp Sandbox
1. In Twilio Console, go to "Messaging" → "Try it out" → "WhatsApp"
2. Follow the setup wizard
3. Note your WhatsApp sandbox number

### 3. Get API Credentials
1. In Twilio Console, go to "Account" → "API keys & tokens"
2. Copy your Account SID and Auth Token

### 4. Update .env file
Replace the placeholder values:

```env
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_WHATSAPP_NUMBER=+1234567890
```

## Testing the Setup

### 1. Restart the Application
After updating the `.env` file, restart your backend server:

```bash
# Stop the current server (Ctrl+C in terminal)
# Then restart
python app.py
```

### 2. Test Email
```bash
curl -X POST http://127.0.0.1:8000/send-email \
  -H "Content-Type: application/json" \
  -d '{"to_email": "test@example.com", "subject": "Test", "body": "Test message"}'
```

### 3. Test WhatsApp
```bash
curl -X POST http://127.0.0.1:8000/send-whatsapp \
  -H "Content-Type: application/json" \
  -d '{"to_number": "+1234567890", "message": "Test WhatsApp message"}'
```

## Troubleshooting

### Email Issues
- **"Authentication failed"**: Check your app password
- **"Connection refused"**: Verify EMAIL_HOST and EMAIL_PORT
- **"Less secure app"**: Use app passwords instead

### WhatsApp Issues
- **"Invalid credentials"**: Verify Account SID and Auth Token
- **"WhatsApp not enabled"**: Complete the WhatsApp sandbox setup
- **"Number not registered"**: Test with your own number first

## Security Notes

- Never commit your `.env` file to version control
- Use app passwords instead of your main email password
- Regularly rotate your API keys
- Monitor your Twilio usage to avoid unexpected charges

## Cost Information

- **Twilio WhatsApp**: ~$0.005 per message (after free tier)
- **Email**: Usually free with Gmail
- Check Twilio pricing for your region

## Support

If you encounter issues:
1. Check the backend logs for error messages
2. Verify all environment variables are set correctly
3. Test with simple curl commands first
4. Contact support if needed