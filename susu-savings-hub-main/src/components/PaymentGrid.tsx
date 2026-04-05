import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Tables } from "@/integrations/supabase/types";

const WEEKS = Array.from({ length: 28 }, (_, i) => i + 1);

interface Props {
  members: Tables<"members">[];
  paymentMap: Record<string, Set<number>>;
  currentWeek: number;
  onToggle: (memberId: string, week: number, paid: boolean) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, name: string) => void;
}

export const PaymentGrid = ({ members, paymentMap, currentWeek, onToggle, onDelete, onUpdate }: Props) => {
  const { user } = useAuth();
  const isAdmin = !!user;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const startEdit = (member: Tables<"members">) => {
    setEditingId(member.id);
    setEditName(member.name);
  };

  const saveEdit = (id: string) => {
    if (editName.trim()) {
      onUpdate(id, editName.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="glass-card rounded-xl overflow-hidden animate-fade-in">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="sticky left-0 z-10 bg-card px-3 py-3 text-left text-muted-foreground font-medium min-w-[140px]">
                Member
              </th>
              {WEEKS.map((w) => (
                <th
                  key={w}
                  className={`px-1 py-3 text-center text-xs font-medium min-w-[36px] ${
                    w === currentWeek ? "text-warning" : "text-muted-foreground"
                  }`}
                >
                  {w}
                </th>
              ))}
              <th className="px-3 py-3 text-center text-muted-foreground font-medium min-w-[50px]">
                Total
              </th>
              {isAdmin && (
                <th className="px-3 py-3 text-center text-muted-foreground font-medium min-w-[80px]">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {members.map((member) => {
              const paid = paymentMap[member.id] || new Set();
              const total = paid.size;

              return (
                <tr key={member.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                  <td className="sticky left-0 z-10 bg-card px-3 py-2">
                    {editingId === member.id ? (
                      <div className="flex items-center gap-1">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-7 text-sm bg-secondary border-border"
                          onKeyDown={(e) => e.key === "Enter" && saveEdit(member.id)}
                          autoFocus
                        />
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => saveEdit(member.id)}>
                          <Check className="w-3 h-3 text-success" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingId(null)}>
                          <X className="w-3 h-3 text-destructive" />
                        </Button>
                      </div>
                    ) : (
                      <span className="text-foreground font-medium truncate block max-w-[120px]">{member.name}</span>
                    )}
                  </td>
                  {WEEKS.map((w) => {
                    const isPaid = paid.has(w);
                    const isCurrent = w === currentWeek;
                    return (
                      <td key={w} className="px-1 py-2 text-center">
                        <button
                          onClick={() => isAdmin && onToggle(member.id, w, isPaid)}
                          disabled={!isAdmin}
                          className={`
                            ${isAdmin ? "payment-cell-admin" : "payment-cell"}
                            ${isPaid ? "payment-paid" : "payment-unpaid"}
                            ${isCurrent ? "payment-current-week" : ""}
                          `}
                          title={`Week ${w}: ${isPaid ? "Paid" : "Unpaid"}`}
                        >
                          {isPaid ? "✓" : ""}
                        </button>
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 text-center">
                    <span className={`font-bold ${total === 28 ? "text-success" : total > 0 ? "text-primary" : "text-muted-foreground"}`}>
                      {total}/28
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => startEdit(member)}>
                          <Pencil className="w-3.5 h-3.5 text-accent" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                              <Trash2 className="w-3.5 h-3.5 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="glass-card border-border">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-foreground">Delete Member</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete <strong>{member.name}</strong>? All their payment records will also be deleted.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => onDelete(member.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
            {members.length === 0 && (
              <tr>
                <td colSpan={30 + (isAdmin ? 1 : 0)} className="text-center py-12 text-muted-foreground">
                  No members yet. {isAdmin ? "Add your first member above." : "Admin needs to add members."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
