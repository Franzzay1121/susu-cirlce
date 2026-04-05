import { Users, DollarSign, TrendingUp, Calendar } from "lucide-react";

interface Props {
  totalMembers: number;
  totalPayments: number;
  totalPossible: number;
  currentWeek: number;
}

export const StatsCards = ({ totalMembers, totalPayments, totalPossible, currentWeek }: Props) => {
  const pct = totalPossible > 0 ? Math.round((totalPayments / totalPossible) * 100) : 0;

  const stats = [
    { icon: Users, label: "Members", value: totalMembers, color: "text-accent" },
    { icon: DollarSign, label: "Payments", value: totalPayments, color: "text-success" },
    { icon: TrendingUp, label: "Completion", value: `${pct}%`, color: "text-primary" },
    { icon: Calendar, label: "Current Week", value: currentWeek, color: "text-warning" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((s) => (
        <div key={s.label} className="stat-card animate-slide-up">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-secondary ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-muted-foreground text-xs">{s.label}</p>
              <p className="text-foreground text-xl font-bold">{s.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
