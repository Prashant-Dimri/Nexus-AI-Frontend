import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Clock, Calendar } from "lucide-react";

const getDaysDiff = (date) => {
  if (!date) return null;
  const today = new Date();
  const target = new Date(date);
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
};

const getPriority = (days) => {
  if (days === null) return "neutral";
  if (days <= 5) return "high";
  if (days <= 10) return "medium";
  return "low";
};

const priorityColors = {
  high: "bg-rose-100 text-rose-700 border-rose-200",
  medium: "bg-orange-100 text-orange-700 border-orange-200",
  low: "bg-teal-100 text-teal-700 border-teal-200",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function CaseDeadlines({
  previousCourtDate,
  nextCourtDate,
}) {
  const previousDays = getDaysDiff(previousCourtDate);
  const nextDays = getDaysDiff(nextCourtDate);

  const deadlines = [
    {
      id: "prev",
      title: "Last Hearing Concluded",
      date: previousCourtDate,
      days:
        previousDays !== null
          ? `${Math.abs(previousDays)} days ago`
          : "—",
      priority: "neutral",
    },
    {
      id: "next",
      title: "Next Hearing Scheduled",
      date: nextCourtDate,
      days:
        nextDays !== null
          ? `${nextDays} days remaining`
          : "Not scheduled",
      priority: getPriority(nextDays),
    },
  ];

  return (
    <Card className="p-8 shadow-md border-slate-200/60 h-[420px] flex flex-col">
      <h2 className="text-2xl mb-6 text-slate-900">
        Court Timeline
      </h2>

      <div className="space-y-4">
        {deadlines.map((d) => (
          <div
            key={d.id}
            className="p-5 rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50/30"
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-slate-900">{d.title}</h3>
              <Badge
                variant="outline"
                className={priorityColors[d.priority]}
              >
                {d.priority}
              </Badge>
            </div>

            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="w-4 h-4" />
                <span>
                  {d.date
                    ? new Date(d.date).toLocaleDateString()
                    : "—"}
                </span>
              </div>

              <div className="flex items-center gap-2 text-slate-600">
                <Clock className="w-4 h-4" />
                <span className="font-medium">{d.days}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
