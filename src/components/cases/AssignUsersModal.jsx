import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import api from "../../utils/axios";

const AssignUsersModal = ({ open, onClose, caseId }) => {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    if (!open) return;

    const fetchUsers = async () => {
      const { data } = await api.get(`/api/v1/users/assignable-users`, {
        params: { case_id: caseId },
      });
      setUsers(data);
    };

    fetchUsers();
  }, [open, caseId]);

  const toggleUser = (id) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((i) => i !== id)
        : [...prev, id]
    );
  };

  const handleAssign = async () => {
    await api.post(`/api/v1/cases/${caseId}/assign-users`, selected);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-h-[70vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign Users</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          {users.map((u) => (
            <div key={u.id} className="flex items-center gap-2">
              <Checkbox
                checked={selected.includes(u.id)}
                onCheckedChange={() => toggleUser(u.id)}
              />
              <span>{u.full_name} ({u.email})</span>
            </div>
          ))}
        </div>

        <Button onClick={handleAssign} className="mt-4 w-full">
          Assign Selected Users
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default AssignUsersModal;