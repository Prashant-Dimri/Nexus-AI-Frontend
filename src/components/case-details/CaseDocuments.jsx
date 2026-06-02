import api from '../../utils/axios';
import useToast from '../../hooks/useToast';
import { useState } from 'react';

import { Card } from '../ui/card';
import { Button } from '../ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Badge } from '../ui/badge';

import { Upload, FileText, Eye, Cpu } from 'lucide-react';

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export default function CaseDocuments({ caseId, files = [], refreshCase }) {
  const { showToast } = useToast();

  const [uploading, setUploading] = useState(false);
  const [trainingFileId, setTrainingFileId] = useState(null);

  const formatFileSize = (bytes) => {
    if (!bytes) return '—';
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  /* ---------------- FILE UPLOAD ---------------- */
  const handleFileUpload = async (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (!selectedFiles.length) return;

    for (const file of selectedFiles) {
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        showToast('Only PDF or DOCX files are allowed', 'error');
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        showToast('Each file must be under 25 MB', 'error');
        return;
      }
    }

    setUploading(true);

    try {
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append('file', file);

        await api.post('/api/v1/files/upload', formData, {
          params: { case_id: caseId },
        });
      }

      showToast('Files uploaded successfully', 'success');
      await refreshCase();
    } catch {
      showToast('File upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  /* ---------------- TRAIN FILE ---------------- */
  const handleTrainFile = async (fileId) => {
    setTrainingFileId(fileId);

    try {
      await api.post(`/api/v1/files/${fileId}/train`);

      showToast('Training process started', 'success');
      await refreshCase();
    } catch (error) {
      const msg =
        error?.response?.data?.detail || 'Failed to start training';

      showToast(msg, 'error');
    } finally {
      setTrainingFileId(null);
    }
  };

  /* ---------------- VIEW FILE ---------------- */
  const handleViewFile = async (fileId) => {
    try {
      const response = await api.get(`/api/v1/files/${fileId}/view`, {
        responseType: 'blob',
      });

      const fileUrl = window.URL.createObjectURL(response.data);
      window.open(fileUrl, '_blank', 'noopener,noreferrer');

      window.setTimeout(() => {
        window.URL.revokeObjectURL(fileUrl);
      }, 60_000);
    } catch {
      showToast('Unable to open the document right now.', 'error');
    }
  };

  /* ---------------- RENDER ---------------- */
  return (
    <Card className='p-8 shadow-md border-slate-200/60 hover:shadow-lg transition-shadow'>
      {/* Header */}
      <div className='flex items-center justify-between mb-8'>
        <div>
          <h2 className='text-2xl text-slate-900 mb-2'>Case Documents</h2>
          <p className='text-sm text-slate-500'>
            {files.length} files uploaded
          </p>
        </div>

        <input
          id='case-doc-upload'
          type='file'
          multiple
          hidden
          onChange={handleFileUpload}
        />

        <Button
          asChild
          disabled={uploading}
          className='bg-gradient-to-r from-blue-600 to-indigo-600'
        >
          <label
            htmlFor='case-doc-upload'
            className='cursor-pointer flex items-center'
          >
            <Upload className='w-4 h-4 mr-2' />
            {uploading ? 'Uploading...' : 'Upload Documents'}
          </label>
        </Button>
      </div>

      <div className='border border-slate-200 rounded-xl overflow-hidden'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Document</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Size</TableHead>
              <TableHead className='text-right'>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {files.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className='text-center py-12'>
                  No documents uploaded yet
                </TableCell>
              </TableRow>
            ) : (
              files.map((file) => (
                <TableRow key={file.id}>
                  <TableCell>
                    <div className='flex items-center gap-3'>
                      <FileText className='w-4 h-4 text-blue-600' />
                      {file.filename}
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge>{file.status}</Badge>
                  </TableCell>

                  <TableCell>{formatFileSize(file.file_size)}</TableCell>

                  <TableCell className='text-right'>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleViewFile(file.id)}
                    >
                      <Eye className='w-4 h-4' />
                    </Button>

                    {file.status?.toUpperCase() === 'DRAFT' && (
                      <Button
                        size='sm'
                        disabled={trainingFileId === file.id}
                        onClick={() => handleTrainFile(file.id)}
                      >
                        <Cpu className='w-4 h-4 mr-1' />
                        Train
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
