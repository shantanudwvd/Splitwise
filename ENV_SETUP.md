# Environment Variables Setup

This project requires environment variables to be configured for both the backend and frontend.

## Backend Environment Variables

1. Copy the example file:
   ```bash
   cd backend
   cp .env.example .env
   ```

2. Edit `backend/.env` and fill in your actual values:

   ```env
   # Server Configuration
   PORT=4000
   NODE_ENV=development

   # MongoDB Configuration
   MONGODB_URI=mongodb://localhost:27017
   MONGODB_DB=splitwise_app

   # JWT Secret (use a strong random string in production)
   JWT_SECRET=your-strong-random-secret-here

   # CORS Configuration
   CORS_ORIGIN=http://localhost:5173

   # AWS SES Configuration
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your-aws-access-key-id
   AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key

   # Email Configuration
   EMAIL_FROM=noreply@yourdomain.com
   FRONTEND_URL=http://localhost:5173

   # OpenAI API Key (optional - for AI features)
   OPENAI_API_KEY=your-openai-api-key

   # Cloudinary (for profile avatar uploads)
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

### Getting AWS Credentials

1. Go to [AWS Console](https://console.aws.amazon.com/)
2. Navigate to **IAM** → **Users** → Your User → **Security credentials**
3. Click **Create access key**
4. Choose **Application running outside AWS** (or appropriate option)
5. Copy the **Access key ID** and **Secret access key**
6. **Important**: Save the secret key immediately - it won't be shown again!

### Email Setup

- The `EMAIL_FROM` address must be verified in AWS SES before sending emails
- For development, use SES sandbox mode (can only send to verified emails)
- For production, request production access in SES console

## Frontend Environment Variables

1. Copy the example file:
   ```bash
   cd frontend
   cp .env.example .env
   ```

2. Edit `frontend/.env` and configure:

   ```env
   # API Configuration
   VITE_API_URL=http://localhost:4000
   ```

   **Note**: In production, change this to your backend API URL.

## Important Notes

- `.env` files are gitignored and should **never** be committed to version control
- `.env.example` files are safe to commit and serve as templates
- Never share your actual `.env` files or commit them to git
- For production, use secure secret management (AWS Secrets Manager, etc.)



