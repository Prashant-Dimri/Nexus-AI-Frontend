import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/axios';
import { createCaseSchema } from '../../validation/case.schema';
import { getYupErrors } from '../../utils/yupErrors';

import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import useToast from '../../hooks/useToast';

import { Gavel, Upload, FileText, X, ArrowLeft, Loader2 } from 'lucide-react';

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const CreateCase = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({ case_name: '' });
  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const { showToast } = useToast();

  /* ---------------- VALIDATION ---------------- */
  const validateForm = async (values) => {
    try {
      await createCaseSchema.validate(values, { abortEarly: false });
      setFieldErrors({});
      return true;
    } catch (err) {
      setFieldErrors(getYupErrors(err));
      return false;
    }
  };

  const handleChange = async (e) => {
    const { name, value } = e.target;
    const updated = { ...form, [name]: value };
    setForm(updated);
    await validateForm(updated);
  };

  /* ---------------- FILE ---------------- */
  const handleFileSelect = (selectedFile) => {
    setError('');

    if (!selectedFile) return;

    if (!ALLOWED_FILE_TYPES.includes(selectedFile.type)) {
      setError('Only PDF or DOCX files are allowed.');
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('File size must be less than 25 MB.');
      return;
    }

    setFile(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isValid = await validateForm(form);
    if (!isValid) return;

    if (!file) {
      setError('A case document is required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('case_name', form.case_name);
      formData.append('file', file);

      const { data } = await api.post('/api/v1/cases', formData, {
        timeout: 60000,
      });

      showToast('Your case was created successfully.', 'success');

      navigate(`/cases/${data.id}`);
    } catch (err) {
      if (err.code === 'ECONNABORTED') {
        showToast(
          'The request is taking longer than expected. Please wait or try again.',
          'warning'
        );

        setError('The request took too long. Please try again.');
      } else {
        const message =
          err.response?.data?.message ||
          'Failed to create case. Please try again.';

        showToast(message, 'error');

        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20'>
      {/* Header */}
      <div className='bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 border-b border-slate-200/60 shadow-sm'>
        <div className='max-w-4xl mx-auto px-8 py-8'>
          <div className='flex items-center gap-4'>
            <Button
              variant='ghost'
              onClick={() => navigate('/cases')}
              className='hover:bg-slate-100'
            >
              <ArrowLeft className='w-4 h-4 mr-1' />
              Back
            </Button>

            <div className='bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-xl shadow-lg shadow-blue-600/20'>
              <Gavel className='w-6 h-6 text-white' />
            </div>

            <div>
              <h1 className='text-3xl text-slate-900 mb-1'>Create Case</h1>
              <p className='text-slate-600'>
                Register a new legal case and upload the primary document
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className='max-w-4xl mx-auto px-8 py-10'>
        <Card className='shadow-lg border-slate-200/60'>
          <form onSubmit={handleSubmit} className='p-8 space-y-8'>
            {/* Error */}
            {error && (
              <div className='border border-rose-200 bg-rose-50 text-rose-700 rounded-lg px-4 py-3 text-sm'>
                {error}
              </div>
            )}

            {/* Case Name */}
            <div>
              <label className='block text-sm text-slate-600 mb-2'>
                Case Name <span className='text-rose-500'>*</span>
              </label>
              <Input
                name='case_name'
                value={form.case_name}
                onChange={handleChange}
                placeholder='e.g. Acme Corp vs Global Tech'
                className='py-6 text-base'
                maxLength={50}
              />
              <div className='flex justify-between text-xs mt-1'>
                <span className='text-rose-600'>{fieldErrors.case_name}</span>
                <span className='text-slate-500'>
                  {form.case_name.length}/50
                </span>
              </div>
            </div>

            {/* File Upload */}
            <div>
              <label className='block text-sm text-slate-600 mb-2'>
                Case Document <span className='text-rose-500'>*</span>
              </label>

              <div className='border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50/50'>
                {!file ? (
                  <label className='flex flex-col items-center justify-center gap-3 cursor-pointer'>
                    <Upload className='w-8 h-8 text-slate-400' />
                    <p className='text-sm text-slate-600'>
                      Click to upload PDF or DOCX
                    </p>
                    <p className='text-xs text-slate-400'>Max size 25MB</p>
                    <input
                      type='file'
                      hidden
                      accept='.pdf,.docx'
                      onChange={(e) => handleFileSelect(e.target.files[0])}
                    />
                  </label>
                ) : (
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                      <FileText className='w-6 h-6 text-blue-600' />
                      <div>
                        <p className='text-sm text-slate-900 font-medium'>
                          {file.name}
                        </p>
                        <p className='text-xs text-slate-500'>
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>

                    <Button
                      type='button'
                      variant='ghost'
                      onClick={() => setFile(null)}
                    >
                      <X className='w-4 h-4' />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className='flex justify-end gap-3 pt-4 border-t border-slate-200'>
              <Button
                type='button'
                variant='outline'
                disabled={loading}
                onClick={() => navigate('/cases')}
              >
                Cancel
              </Button>

              <Button
                type='submit'
                disabled={loading}
                className='bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md'
              >
                {loading ? (
                  <>
                    <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                    Creating…
                  </>
                ) : (
                  'Create Case'
                )}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default CreateCase;
