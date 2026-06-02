import { useEffect, useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import { getRequiredApprovalFiles,approveFile } from '../../services/approvalApi';

const FALLBACK = '-';

const ApprovalList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState(null);

  const fetchApprovals = async () => {
    try {
      const response = await getRequiredApprovalFiles();

      const grouped = response.reduce((accumulator, item) => {
        if (!accumulator[item.case_id]) {
          accumulator[item.case_id] = {
            case_name: item.case_name,
            files: [],
          };
        }

        accumulator[item.case_id].files.push(item);
        return accumulator;
      }, {});

      setData(Object.entries(grouped));
    } catch (error) {
      console.error('Approval fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleApprove = async (fileId) => {
    try {
      setApprovingId(fileId);
      await approveFile(fileId); // API hit
      setData((previousData) =>
        previousData
          .map(([caseId, caseData]) => [
            caseId,
            {
              ...caseData,
              files: caseData.files.filter((file) => file.file_id !== fileId),
            },
          ])
          .filter(([, caseData]) => caseData.files.length > 0)
      );
    } catch (error) {
      console.error('Approve error:', error);
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <Card className='rounded-3xl border-slate-200/60 bg-white/90 p-10 shadow-lg'>
      <div className='mb-10 flex items-center justify-between'>
        <h2 className='text-3xl text-slate-900'>Required Approval Files</h2>
      </div>

      {loading ? (
        <div className='py-20 text-center text-lg text-slate-500'>
          Loading approvals...
        </div>
      ) : data.length === 0 ? (
        <div className='py-20 text-center text-lg text-slate-500'>
          No pending approvals
        </div>
      ) : (
        data.map(([caseId, caseData]) => (
          <div
            key={caseId}
            className='mb-12 rounded-2xl border border-slate-200/60 bg-white shadow-sm transition-all duration-300 hover:shadow-lg'
          >
            <div className='flex items-center justify-between rounded-t-2xl border-b bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-5'>
              <div>
                <h3 className='text-xl text-slate-800'>{caseData.case_name}</h3>
                <p className='mt-1 text-sm text-slate-500'>
                  Case ID: <span className='font-medium text-blue-600'>{caseId}</span>
                </p>
              </div>

              <span className='rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-600 shadow-sm'>
                {caseData.files.length} Files
              </span>
            </div>

            <div className='overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow className='bg-slate-50/70'>
                    <TableHead className='text-slate-700'>File ID</TableHead>
                    <TableHead className='text-slate-700'>File Name</TableHead>
                    <TableHead className='text-slate-700'>Requested By</TableHead>
                    <TableHead className='text-slate-700'>Roles</TableHead>
                    <TableHead className='text-right text-slate-700'>Action</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {caseData.files.map((file) => (
                    <TableRow
                      key={file.file_id}
                      className='group transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50'
                    >
                      <TableCell className='font-semibold text-slate-900'>
                        <span className='rounded-md bg-slate-100 px-2 py-1 text-xs'>
                          {file.file_id}
                        </span>
                      </TableCell>

                      <TableCell className='font-medium text-slate-700'>
                        {file.file_name || FALLBACK}
                      </TableCell>

                      <TableCell>
                        {file.requested_by ? (
                          <div className='flex flex-col'>
                            <span className='text-sm text-slate-900'>
                              {file.requested_by.name}
                            </span>
                            <span className='text-xs text-slate-500'>
                              {file.requested_by.email}
                            </span>
                          </div>
                        ) : (
                          <span className='text-xs italic text-slate-400'>
                            Not requested
                          </span>
                        )}
                      </TableCell>

                      <TableCell>
                        {file.requested_by?.roles?.length ? (
                          <div className='flex flex-wrap gap-1'>
                            {file.requested_by.roles.map((role, index) => (
                              <span
                                key={`${role}-${index}`}
                                className='rounded-full border border-blue-200 bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700'
                              >
                                {role}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className='text-xs italic text-slate-400'>{FALLBACK}</span>
                        )}
                      </TableCell>

                      <TableCell className='pt-3 text-right align-top'>
                        <div className='flex items-start justify-end'>
                          <Button
                            size='sm'
                            onClick={() => handleApprove(file.file_id)}
                            disabled={approvingId === file.file_id}
                            className='flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-2 font-medium text-white shadow-md transition-all duration-300 hover:from-emerald-600 hover:to-green-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50'
                          >
                            <CheckCircle className='h-4 w-4' />
                            {approvingId === file.file_id ? 'Approving...' : 'Approve'}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        ))
      )}
    </Card>
  );
};

export default ApprovalList;
