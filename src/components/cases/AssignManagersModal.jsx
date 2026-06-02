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

const AssignManagersModal = ({ open, onClose, caseId }) => {
  const [managers, setManagers] = useState([]);
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    if (!open) return;

    const fetchManagers = async () => {
      const { data } = await api.get(`/api/v1/users/assignable-managers`, {
        params: { case_id: caseId },
      });
      setManagers(data);
    };

    fetchManagers();
  }, [open, caseId]);

  const toggle = (id) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((i) => i !== id)
        : [...prev, id]
    );
  };

  const handleAssign = async () => {
    await api.post(`/api/v1/cases/${caseId}/assign-managers`, selected);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Managers</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          {managers.map((m) => (
            <div key={m.id} className="flex items-center gap-2">
              <Checkbox
                checked={selected.includes(m.id)}
                onCheckedChange={() => toggle(m.id)}
              />
              <span>{m.full_name} ({m.email})</span>
            </div>
          ))}
        </div>

        <Button onClick={handleAssign} className="mt-4 w-full">
          Assign Selected Managers
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default AssignManagersModal;