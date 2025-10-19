# Deployment Guide

## Vercel Deployment

This application is ready for deployment on Vercel. Follow these steps:

### 1. Prepare Your Repository

1. Initialize git in your project:
```bash
git init
git add .
git commit -m "Initial commit: File Manager with InsForge"
```

2. Push to GitHub:
```bash
git remote add origin https://github.com/yourusername/file-manager.git
git push -u origin main
```

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your GitHub repository
4. Configure the project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

### 3. Environment Variables

Set the following environment variable in Vercel:

- `NEXT_PUBLIC_INSFORGE_URL`: `https://ttrcybs5.us-east.insforge.app`

### 4. Deploy

Click "Deploy" and wait for the deployment to complete.

## Environment Configuration

The application requires the following environment variable:

```bash
NEXT_PUBLIC_INSFORGE_URL=https://ttrcybs5.us-east.insforge.app
```

## Production Checklist

- ✅ Database schema created (`files` table)
- ✅ Storage bucket configured (`file-storage`)
- ✅ Authentication providers enabled (Google, GitHub)
- ✅ Application builds successfully
- ✅ All components properly typed
- ✅ Responsive design implemented
- ✅ File upload/download working
- ✅ Shareable links functional
- ✅ Real-time updates implemented

## Post-Deployment

After deployment:

1. Test user registration and login
2. Test file upload functionality
3. Test file sharing with public links
4. Verify OAuth providers work correctly
5. Test responsive design on mobile devices

## Troubleshooting

### Common Issues

1. **Build Failures**: Ensure all dependencies are installed
2. **Environment Variables**: Verify `NEXT_PUBLIC_INSFORGE_URL` is set
3. **Authentication**: Check OAuth provider configuration
4. **File Uploads**: Verify storage bucket permissions

### Support

For issues with:
- **InsForge Backend**: Check backend logs and configuration
- **Vercel Deployment**: Check Vercel function logs
- **Application**: Check browser console for errors
