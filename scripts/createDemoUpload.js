#!/usr/bin/env node
const path = require('path');
const { saveUpload } = require(path.join(process.cwd(), 'lib', 'db'));

(async () => {
  const fileId = `demo-${Date.now()}`;
  const storedPath = path.join(process.cwd(), 'uploads', `${fileId}-missing.pdf`);
  const originalName = 'demo-judgment.pdf';

  await saveUpload({ fileId, originalName, storedPath });
  console.log('Created demo upload with fileId:', fileId);
})();
