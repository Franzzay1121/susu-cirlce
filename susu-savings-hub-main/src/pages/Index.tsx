import { useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMembers } from "@/hooks/useMembers";
import { usePayments } from "@/hooks/usePayments";
import { LoginDialog } from "@/components/LoginDialog";
import { StatsCards } from "@/components/StatsCards";
import { AddMemberForm } from "@/components/AddMemberForm";
import { PaymentGrid } from "@/components/PaymentGrid";
import { exportToExcel } from "@/lib/exportToExcel";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import bgImage from "@/assets/bg-financial.jpg";

const getCurrentWeek = (): number => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now.getTime() - start.getTime();
  const week = Math.ceil(diff / (7 * 24 * 60 * 60 * 1000));
  return Math.min(Math.max(week % 28 || 28, 1), 28);
};

const Index = () => {
  const { user } = useAuth();
  const { members, isLoading: membersLoading, addMember, updateMember, deleteMember } = useMembers();
  const { isLoading: paymentsLoading, togglePayment, getPaymentMap } = usePayments();

  const paymentMap = useMemo(() => getPaymentMap(), [getPaymentMap]);
  const currentWeek = useMemo(() => getCurrentWeek(), []);
  const isAdmin = !!user;

  const totalPayments = useMemo(() => {
    let count = 0;
    Object.values(paymentMap).forEach((s) => (count += s.size));
    return count;
  }, [paymentMap]);

  const loading = membersLoading || paymentsLoading;

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="min-h-screen bg-background/80 backdrop-blur-sm">
        <div className="container max-w-7xl mx-auto px-3 py-4 space-y-5">
          {/* Header */}
          <header className="flex items-center justify-between animate-fade-in">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                Susu Tracker
              </h1>
              <p className="text-muted-foreground text-sm mt-0.5">
                28-Week Savings Group Manager
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isAdmin && members.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 border-border"
                  onClick={() => exportToExcel(members, paymentMap)}
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Export</span>
                </Button>
              )}
              <LoginDialog />
            </div>
          </header>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* Stats */}
              <StatsCards
                totalMembers={members.length}
                totalPayments={totalPayments}
                totalPossible={members.length * 28}
                currentWeek={currentWeek}
              />

              {/* Add Member */}
              {isAdmin && (
                <div className="glass-card rounded-xl p-4 animate-slide-up">
                  <h2 className="text-foreground font-semibold mb-3">Add Member</h2>
                  <AddMemberForm
                    onAdd={(name) => addMember.mutate(name)}
                    isPending={addMember.isPending}
                  />
                </div>
              )}

              {/* Payment Grid */}
              <PaymentGrid
                members={members}
                paymentMap={paymentMap}
                currentWeek={currentWeek}
                onToggle={(memberId, week, paid) =>
                  togglePayment.mutate({ memberId, week, currentlyPaid: paid })
                }
                onDelete={(id) => deleteMember.mutate(id)}
                onUpdate={(id, name) => updateMember.mutate({ id, name })}
              />

              <footer className="border-t border-border/50 pt-4 text-center text-sm text-muted-foreground">
                Franzzay/dogbe/Francis — All rights reserved.
              </footer>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;
