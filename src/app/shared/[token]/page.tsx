'use client';

import { SharedFileViewer } from '@/components/shared-file-viewer';

interface SharedFilePageProps {
  params: {
    token: string;
  };
}

export default function SharedFilePage({ params }: SharedFilePageProps) {
  return <SharedFileViewer shareToken={params.token} />;
}
