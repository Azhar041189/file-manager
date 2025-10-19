# File Manager

A modern, production-grade file management application built with Next.js, Shadcn UI, and InsForge backend.

## Features

- 🔐 **User Authentication**: Sign up, sign in, and OAuth (Google, GitHub)
- 📁 **File Management**: Upload, view, and delete files
- 🔗 **Shareable Links**: Generate unique links to share files publicly
- 📱 **Responsive Design**: Modern UI that works on all devices
- ⚡ **Real-time Updates**: Instant file operations without page refresh
- 🎨 **Beautiful UI**: Built with Shadcn UI components

## Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **UI Components**: Shadcn UI
- **Backend**: InsForge (Database, Storage, Authentication)
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- InsForge backend (already configured)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp env.example .env.local
```

3. Update the InsForge URL in `.env.local`:
```
NEXT_PUBLIC_INSFORGE_URL=your_insforge_backend_url
```

### Development vs Production

**Current Setup (Development Mode):**
- Uses mock InsForge client for testing
- All authentication and file operations are simulated
- Perfect for UI development and testing

**Production Mode:**
- Replace `insforge` import with `insforgeProduction` in your components
- Connects to your actual InsForge backend
- Real authentication and file operations

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Deployment

The application is ready for deployment on Vercel:

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set the environment variable `NEXT_PUBLIC_INSFORGE_URL`
4. Deploy!

## Usage

### Authentication

- **Sign Up**: Create a new account with email and password
- **Sign In**: Use your credentials or OAuth providers (Google, GitHub)
- **Profile**: Update your profile information

### File Management

- **Upload**: Drag and drop files or click to browse (10MB limit)
- **View**: See all your files with metadata
- **Download**: Click to download any file
- **Delete**: Remove files you no longer need
- **Share**: Generate public links for files

### Sharing Files

1. Upload a file to your dashboard
2. Click the "Share" button on any file
3. Toggle the file to "Public" if needed
4. Copy the shareable link
5. Share the link with others

Anyone with the link can view and download the file.

## Database Schema

The application uses the following InsForge database tables:

### `users` table
- `id` (UUID, Primary Key)
- `email` (String)
- `role` (String)
- `nickname` (String, Optional)
- `bio` (String, Optional)
- `avatar_url` (String, Optional)

### `files` table
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `filename` (String)
- `original_name` (String)
- `file_size` (BigInt)
- `mime_type` (String)
- `storage_url` (String)
- `storage_key` (String)
- `share_token` (String, Unique)
- `is_public` (Boolean)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

## Storage

Files are stored in the `file-storage` bucket on InsForge. The bucket is configured as public, allowing direct access to shared files.

## API Integration

The application uses the InsForge SDK for all backend operations:

- **Authentication**: User management and OAuth
- **Database**: CRUD operations on files and users
- **Storage**: File upload, download, and management
- **Sharing**: Public file access via share tokens

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
