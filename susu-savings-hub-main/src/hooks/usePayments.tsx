import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const usePayments = () => {
  const queryClient = useQueryClient();

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["payments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("*");
      if (error) throw error;
      return data;
    },
  });

  const togglePayment = useMutation({
    mutationFn: async ({ memberId, week, currentlyPaid }: { memberId: string; week: number; currentlyPaid: boolean }) => {
      if (currentlyPaid) {
        const { error } = await supabase
          .from("payments")
          .delete()
          .eq("member_id", memberId)
          .eq("week", week);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("payments")
          .upsert({ member_id: memberId, week, paid: true }, { onConflict: "member_id,week" });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
    },
  });

  const getPaymentMap = () => {
    const map: Record<string, Set<number>> = {};
    payments.forEach((p) => {
      if (p.paid) {
        if (!map[p.member_id]) map[p.member_id] = new Set();
        map[p.member_id].add(p.week);
      }
    });
    return map;
  };

  return { payments, isLoading, togglePayment, getPaymentMap };
};
