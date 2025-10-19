'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileUpload } from './file-upload';
import { FileList } from './file-list';
import { useFiles } from '@/hooks/use-files';
import { useAuth } from '@/hooks/use-auth';
import { LogOut, User, Upload } from 'lucide-react';
import { toast } from 'sonner';

export function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const { 
    files, 
    loading, 
    uploading, 
    uploadFile, 
    deleteFile, 
    togglePublic, 
    getShareableLink 
  } = useFiles();

  const handleDelete = async (fileId: string) => {
    const result = await deleteFile(fileId);
    if (result.error) {
      toast.error(result.error);
    }
  };

  const handleTogglePublic = async (fileId: string, isPublic: boolean) => {
    const result = await togglePublic(fileId, isPublic);
    if (result.error) {
      toast.error(result.error);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out successfully');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Upload className="h-8 w-8 text-blue-600" />
              <h1 className="text-xl font-semibold text-gray-900">File Manager</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-700">
                  {profile?.nickname || user?.email}
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Files</CardTitle>
              <CardDescription>
                Drag and drop files here or click to browse. Maximum file size: 10MB
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FileUpload />
            </CardContent>
          </Card>

          {/* Files Section */}
          <Card>
            <CardHeader>
              <CardTitle>Your Files</CardTitle>
              <CardDescription>
                {files.length} file{files.length !== 1 ? 's' : ''} stored
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FileList
                files={files}
                loading={loading}
                onDelete={handleDelete}
                onTogglePublic={handleTogglePublic}
                getShareableLink={getShareableLink}
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
