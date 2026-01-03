import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth } from '../../../../middleware/auth';
import { AuthRequest } from '../../../../middleware/auth';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: AuthRequest, res: NextApiResponse) {
  // Require admin authentication
  const isAuthenticated = await requireAuth(req, res, true);
  if (!isAuthenticated) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const form = formidable({
      uploadDir: './public/uploads',
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB
    });

    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const [fields, files] = await form.parse(req);

    const fileArray = Array.isArray(files.file) ? files.file : (files.file ? [files.file] : []);
    
    if (fileArray.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const uploadedFiles: string[] = [];

    for (const file of fileArray) {
      // Generate unique filename
      const ext = path.extname(file.originalFilename || '');
      const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`;
      const filepath = path.join(uploadDir, filename);
      
      // Move file to uploads directory
      fs.renameSync(file.filepath, filepath);

      uploadedFiles.push(`/uploads/${filename}`);
    }

    // Return URLs - single file for backward compatibility, array for multiple
    if (uploadedFiles.length === 1) {
      return res.status(200).json({ url: uploadedFiles[0], urls: uploadedFiles });
    }
    return res.status(200).json({ urls: uploadedFiles });
  } catch (error: any) {
    console.error('Upload error:', error);
    return res.status(500).json({ error: error.message || 'Failed to upload file' });
  }
}

