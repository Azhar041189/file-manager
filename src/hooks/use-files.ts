'use client';

import { useState, useEffect } from 'react';
import { insforge, FileRecord } from '@/lib/insforge';
import { useAuth } from './use-auth';

export function useFiles() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { user } = useAuth();

  const fetchFiles = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await insforge.database
        .from('files')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching files:', error);
        return;
      }

      setFiles(data || []);
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setLoading(false);
    }
  };

  const uploadFile = async (file: File) => {
    if (!user) return { error: 'Not authenticated' };

    setUploading(true);
    try {
      // Upload to storage
      const { data: uploadData, error: uploadError } = await insforge.storage
        .from('file-storage')
        .upload(`${Date.now()}-${file.name}`, file);

      if (uploadError) {
        return { error: (uploadError as any).message || 'Upload failed' };
      }

      // Save file record to database
      const { data: fileData, error: dbError } = await insforge.database
        .from('files')
        .insert([
          {
            user_id: user.id,
            filename: uploadData.key,
            original_name: file.name,
            file_size: file.size,
            mime_type: file.type,
            storage_url: uploadData.url,
            storage_key: uploadData.key,
          },
        ])
        .select()
        .single();

      if (dbError) {
        return { error: (dbError as any).message || 'Database error' };
      }

      // Update local state
      setFiles(prev => [fileData, ...prev]);
      return { data: fileData };
    } catch (error) {
      return { error: 'Upload failed' };
    } finally {
      setUploading(false);
    }
  };

  const deleteFile = async (fileId: string) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      // Find the file to get storage key
      const file = files.find(f => f.id === fileId);
      if (!file) return { error: 'File not found' };

      // Delete from storage
      await insforge.storage
        .from('file-storage')
        .remove([file.storage_key]);

      // Delete from database
      const { error } = await insforge.database
        .from('files')
        .delete()
        .eq('id', fileId)
        .eq('user_id', user.id);

      if (error) {
        return { error: (error as any).message || 'An error occurred' };
      }

      // Update local state
      setFiles(prev => prev.filter(f => f.id !== fileId));
      return {};
    } catch (error) {
      return { error: 'Delete failed' };
    }
  };

  const togglePublic = async (fileId: string, isPublic: boolean) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { data, error } = await insforge.database
        .from('files')
        .update({ is_public: isPublic })
        .eq('id', fileId)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) {
        return { error: (error as any).message || 'An error occurred' };
      }

      // Update local state
      setFiles(prev => prev.map(f => f.id === fileId ? data : f));
      return { data };
    } catch (error) {
      return { error: 'Update failed' };
    }
  };

  const getShareableLink = (file: FileRecord) => {
    return `${window.location.origin}/shared/${file.share_token}`;
  };

  useEffect(() => {
    fetchFiles();
  }, [user]);

  return {
    files,
    loading,
    uploading,
    fetchFiles,
    uploadFile,
    deleteFile,
    togglePublic,
    getShareableLink,
  };
}
