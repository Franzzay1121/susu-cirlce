import * as XLSX from "xlsx";
import type { Tables } from "@/integrations/supabase/types";

export const exportToExcel = (
  members: Tables<"members">[],
  paymentMap: Record<string, Set<number>>
) => {
  const weeks = Array.from({ length: 28 }, (_, i) => i + 1);

  const data = members.map((m) => {
    const paid = paymentMap[m.id] || new Set();
    const row: Record<string, string | number> = { Member: m.name };
    weeks.forEach((w) => {
      row[`Week ${w}`] = paid.has(w) ? "✓" : "";
    });
    row["Total"] = paid.size;
    return row;
  });

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Susu Tracker");
  XLSX.writeFile(wb, "susu-tracker.xlsx");
};
