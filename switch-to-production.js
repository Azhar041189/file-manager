#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Files to update for production mode
const filesToUpdate = [
  'src/hooks/use-auth.ts',
  'src/hooks/use-files.ts',
  'src/components/shared-file-viewer.tsx'
];

// Replace development client with production client
const replacements = [
  {
    from: "import { insforge } from '@/lib/insforge';",
    to: "import { insforgeProduction as insforge } from '@/lib/insforge-production';"
  },
  {
    from: "import { insforge, FileRecord } from '@/lib/insforge';",
    to: "import { insforgeProduction as insforge, FileRecord } from '@/lib/insforge-production';"
  }
];

console.log('🔄 Switching to production mode...');

filesToUpdate.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    let updated = false;
    
    replacements.forEach(({ from, to }) => {
      if (content.includes(from)) {
        content = content.replace(from, to);
        updated = true;
      }
    });
    
    if (updated) {
      fs.writeFileSync(filePath, content);
      console.log(`✅ Updated ${filePath}`);
    }
  }
});

console.log('🎉 Successfully switched to production mode!');
console.log('📝 Remember to set your environment variables:');
console.log('   NEXT_PUBLIC_INSFORGE_URL=https://ttrcybs5.us-east.insforge.app');
