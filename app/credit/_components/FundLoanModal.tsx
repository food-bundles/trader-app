/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { traderService, LoanSession } from "@/app/services/traderService";

/**
 * Take an open loan: the trader offers the credit (% of the request) and the
 * repayment days. The customer then signs the trader's terms; after that the
 * trader approves, which disburses the loan.
 */
export function FundLoanModal({
  isOpen,
  onClose,
  loan,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  loan: LoanSession;
  onSuccess: () => void;
}) {
  const [pct, setPct] = useState("100");
  const [days, setDays] = useState("30");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPct(String(loan.approvalPercentage ?? 100));
      setDays(String(loan.repaymentDays ?? 30));
    }
  }, [isOpen, loan.id, loan.approvalPercentage, loan.repaymentDays]);

  const percentage = Math.min(100, Math.max(1, parseFloat(pct) || 100));
  const amount = Math.round((loan.requestedAmount * percentage) / 100);

  const submit = async () => {
    setLoading(true);
    try {
      await traderService.claimLoan(loan.id, { approvalPercentage: percentage, repaymentDays: parseInt(days) || 30 });
      toast.success("You took this loan. The customer signs your terms next, then you approve it.");
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Couldn't take this loan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Fund loan: {loan.restaurant?.name}</DialogTitle>
          <DialogDescription>
            Other traders stop seeing it. The customer signs your terms, then you approve and the credit goes to their card.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="bg-[#F6F9F7] rounded-lg p-3 text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-[#4A6358]">RRN</span>
              <span className="font-mono text-xs">{loan.rrn}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4A6358]">Requested</span>
              <span className="font-medium">{loan.requestedAmount.toLocaleString()} RWF</span>
            </div>
            {loan.purpose && (
              <div className="flex justify-between">
                <span className="text-[#4A6358]">For</span>
                <span>{loan.purpose}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#4A6358]">You fund ({percentage}%)</span>
              <span className="font-medium text-[#007A35]">{amount.toLocaleString()} RWF</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-sm font-medium mb-1">Credit %</span>
              <Input type="number" min="1" max="100" value={pct} onChange={(e) => setPct(e.target.value)} />
            </label>
            <label className="block">
              <span className="block text-sm font-medium mb-1">Repayment days</span>
              <Input type="number" min="1" value={days} onChange={(e) => setDays(e.target.value)} />
            </label>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={loading} className="flex-1">
            Cancel
          </Button>
          <Button onClick={submit} disabled={loading} className="flex-1 bg-[#0B2E1F] hover:bg-[#0F5C36]">
            {loading ? "Taking..." : "Fund this loan"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
