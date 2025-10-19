'use client';

import { SharedFileViewer } from '@/components/shared-file-viewer';

interface SharedFilePageProps {
  params: Promise<{
    token: string;
  }>;
}

export default async function SharedFilePage({ params }: SharedFilePageProps) {
  const { token } = await params;
  return <SharedFileViewer shareToken={token} />;
}
