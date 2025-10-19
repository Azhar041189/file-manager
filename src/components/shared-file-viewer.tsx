'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { insforge, FileRecord } from '@/lib/insforge';
import { Download, File, Image, FileText, Archive, AlertCircle } from 'lucide-react';

interface SharedFileViewerProps {
  shareToken: string;
}

export function SharedFileViewer({ shareToken }: SharedFileViewerProps) {
  const [file, setFile] = useState<FileRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSharedFile();
  }, [shareToken]);

  const fetchSharedFile = async () => {
    try {
      const { data, error } = await insforge.database
        .from('files')
        .select('*')
        .eq('share_token', shareToken)
        .eq('is_public', true)
        .single();

      if (error) {
        setError('File not found or not publicly accessible');
        return;
      }

      setFile(data);
    } catch (error) {
      setError('Failed to load file');
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return <Image className="w-8 h-8" />;
    if (mimeType.includes('pdf') || mimeType.includes('document')) return <FileText className="w-8 h-8" />;
    if (mimeType.includes('zip') || mimeType.includes('archive')) return <Archive className="w-8 h-8" />;
    return <File className="w-8 h-8" />;
  };

  const handleDownload = () => {
    if (file) {
      window.open(file.storage_url, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading file...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !file) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">File Not Found</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => window.location.href = '/'}>
              Go to File Manager
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Shared File</CardTitle>
          <CardDescription>
            This file has been shared with you
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-center">
            <div className="text-gray-500">
              {getFileIcon(file.mime_type)}
            </div>
          </div>

          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {file.original_name}
            </h3>
            <p className="text-sm text-gray-500">
              {formatFileSize(file.file_size)} • {file.mime_type}
            </p>
            <p className="text-xs text-gray-400">
              Uploaded on {new Date(file.created_at).toLocaleDateString()}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={handleDownload} className="flex-1">
              <Download className="mr-2 h-4 w-4" />
              Download File
            </Button>
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/'}
              className="flex-1"
            >
              Go to File Manager
            </Button>
          </div>

          {file.mime_type.startsWith('image/') && (
            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Preview</h4>
              <div className="border rounded-lg p-4 bg-gray-50">
                <img
                  src={file.storage_url}
                  alt={file.original_name}
                  className="max-w-full h-auto max-h-96 mx-auto rounded"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
