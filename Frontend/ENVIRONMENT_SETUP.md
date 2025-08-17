# Environment Setup Guide

## Frontend Environment Variables

To avoid CORS issues when deployed, you need to set up environment variables for your frontend application.

### 1. Create Environment Files

#### For Development (.env.local)
```bash
# Copy env.example to .env.local
cp env.example .env.local
```

#### For Production (.env.production)
```bash
# Create .env.production file
VITE_API_URL=https://firstservice-1.onrender.com
VITE_APP_NAME=DhobiXpress
VITE_APP_VERSION=1.0.0
```

### 2. Required Environment Variables

| Variable | Description | Example Value |
|----------|-------------|---------------|
| `VITE_API_URL` | Your backend API URL | `https://firstservice-1.onrender.com` |
| `VITE_APP_NAME` | Application name | `DhobiXpress` |
| `VITE_APP_VERSION` | Application version | `1.0.0` |

### 3. Deployment Platforms

#### Render.com
1. Go to your frontend service dashboard
2. Navigate to Environment section
3. Add the environment variables listed above

#### Vercel
1. Go to your project dashboard
2. Navigate to Settings > Environment Variables
3. Add the environment variables listed above

#### Netlify
1. Go to your site dashboard
2. Navigate to Site settings > Environment variables
3. Add the environment variables listed above

### 4. Local Development

For local development, create a `.env.local` file:

```bash
# .env.local
VITE_API_URL=http://localhost:8080
VITE_APP_NAME=DhobiXpress
VITE_APP_VERSION=1.0.0
```

### 5. Build and Deploy

After setting up environment variables:

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Deploy the dist folder
```

### 6. Verify Configuration

The application will automatically use the configured API URL for all geocoding requests, avoiding CORS issues.

### 7. Troubleshooting

If you still see CORS errors:
1. Check that `VITE_API_URL` is set correctly
2. Ensure your backend is running and accessible
3. Verify that the geocoding proxy routes are working
4. Check browser console for specific error messages

### 8. Security Notes

- Never commit `.env` files to version control
- Use HTTPS URLs for production
- Keep API keys secure and rotate them regularly
