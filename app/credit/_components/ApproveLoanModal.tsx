/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { traderService, LoanSession } from "@/app/services/traderService";
import {toast } from "sonner";

interface ApproveLoanModalProps {
  isOpen: boolean;
  onClose: () => void;
  loan: LoanSession;
  onSuccess: () => void;
}

export function ApproveLoanModal({ isOpen, onClose, loan, onSuccess }: ApproveLoanModalProps) {
  const [loading, setLoading] = useState(false);
  const [approvalPercentage, setApprovalPercentage] = useState("100");
  const [repaymentDays, setRepaymentDays] = useState("30");

  // Pre-fill with the defaults the admin set when accepting the loan (editable).
  useEffect(() => {
    if (isOpen) {
      setApprovalPercentage(String(loan.approvalPercentage ?? 100));
      setRepaymentDays(String(loan.repaymentDays ?? 30));
    }
  }, [isOpen, loan?.id]);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const pct = parseFloat(approvalPercentage) || 100;
      const response = await traderService.approveLoan(loan.id, {
        approvalPercentage: Math.min(100, Math.max(1, pct)),
        approvedAmount: Math.round((loan.requestedAmount * pct) / 100),
        repaymentDays: parseInt(repaymentDays) || 30,
        notes: "",
      });

      if (response.success) {
        toast.success("Loan approved successfully");
        onSuccess();
      } else {
        toast.error("Failed to approve loan");
      }
    } catch (error: any) {
      console.error("Loan approval error:", error);
      const errorMessage = error.response?.data?.message || "Failed to approve loan";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const approvedAmount = Math.round((loan.requestedAmount * (parseFloat(approvalPercentage) || 100)) / 100);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Approve Loan: {loan.restaurant?.name}</DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-4">
          <p className="text-sm text-[#2E4A3B]">
            You are going to approve loan of {approvedAmount.toLocaleString()} RWF and your balance will be decreased.
          </p>

          <div className="bg-[#F6F9F7] rounded-lg p-3 text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-[#4A6358]">RRN</span>
              <span className="font-mono text-xs">{loan.rrn}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4A6358]">Requested</span>
              <span className="font-medium">{loan.requestedAmount.toLocaleString()} RWF</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4A6358]">Approved ({approvalPercentage || 100}%)</span>
              <span className="font-medium text-[#007A35]">{approvedAmount.toLocaleString()} RWF</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Approval %</label>
            <Input
              type="number"
              min="1"
              max="100"
              value={approvalPercentage}
              onChange={(e) => setApprovalPercentage(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Repayment Days</label>
            <Input
              type="number"
              value={repaymentDays}
              onChange={(e) => setRepaymentDays(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={loading} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading || !approvalPercentage} className="flex-1 bg-[#0B2E1F] hover:bg-[#0F5C36]">
            {loading ? "Approving..." : "Approve"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}