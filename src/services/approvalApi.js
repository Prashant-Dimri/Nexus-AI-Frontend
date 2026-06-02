import api from "../utils/axios";

export const getRequiredApprovalFiles = async () => {
  const { data } = await api.get(
    "/api/v1/cases/required-approval-files"
  );
  return data;
};

export const approveFile = async (fileId) => {
  const { data } = await api.post(
    `/api/v1/files/${fileId}/train`
  );
  return data;
};