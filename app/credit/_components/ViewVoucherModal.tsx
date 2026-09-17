/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { LoanSession } from "@/app/services/traderService";
import { formatDateTime } from "@/lib/reusableFunctions";

interface ViewVoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  loan: LoanSession;
}

const statusColor = (status: string) => {
  switch (status) {
    case "APPROVED_LOCKED": return "bg-violet-100 text-violet-800";
    case "ACTIVE": return "bg-green-100 text-green-800";
    case "PARTIALLY_USED": return "bg-teal-100 text-teal-800";
    case "FULLY_USED": return "bg-indigo-100 text-indigo-800";
    case "REQUESTED": return "bg-yellow-100 text-yellow-800";
    case "ACCEPTED": return "bg-blue-100 text-blue-800";
    case "REJECTED": return "bg-red-100 text-red-800";
    case "OVERDUE": return "bg-red-200 text-red-800";
    default: return "bg-gray-100 text-gray-800";
  }
};

export function ViewVoucherModal({ isOpen, onClose, loan }: ViewVoucherModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg border-2 border-green-600 max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center">Loan Session Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Loan Info */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold text-gray-700">Loan Information</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-gray-500">Restaurant</p>
                <p className="font-medium">{loan.restaurant?.name}</p>
              </div>
              <div>
                <p className="text-gray-500">Status</p>
                <Badge className={statusColor(loan.status)}>{loan.status}</Badge>
              </div>
              <div>
                <p className="text-gray-500">RRN</p>
                <p className="font-mono font-medium">{loan.rrn}</p>
              </div>
              <div>
                <p className="text-gray-500">Card (PAN)</p>
                <p className="font-mono font-medium">
                  {loan.card?.pan ? loan.card.pan.replace(/(.{4})/g, "$1 ").trim() : "—"}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Requested Amount</p>
                <p className="font-medium">{loan.requestedAmount?.toLocaleString()} RWF</p>
              </div>
              <div>
                <p className="text-gray-500">Approved Amount</p>
                <p className="font-medium">
                  {loan.approvedAmount ? `${loan.approvedAmount.toLocaleString()} RWF` : "—"}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Approval %</p>
                <p className="font-medium">{loan.approvalPercentage ?? 100}%</p>
              </div>
              <div>
                <p className="text-gray-500">Amount Used</p>
                <p className="font-medium">{loan.amountUsed?.toLocaleString()} RWF</p>
              </div>
              <div>
                <p className="text-gray-500">Outstanding</p>
                <p className="font-medium">{loan.outstandingAmount?.toLocaleString()} RWF</p>
              </div>
              <div>
                <p className="text-gray-500">Unlock Fee</p>
                <p className="font-medium">
                  {loan.unlockFee ? `${loan.unlockFee.toLocaleString()} RWF` : "—"}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Unlock Status</p>
                <p className="font-medium">{loan.unlockStatus}</p>
              </div>
              <div>
                <p className="text-gray-500">Repayment Days</p>
                <p className="font-medium">{loan.repaymentDays ? `${loan.repaymentDays} days` : "—"}</p>
              </div>
              {loan.approvedAt && (
                <div>
                  <p className="text-gray-500">Approved Date</p>
                  <p className="font-medium">{formatDateTime(loan.approvedAt)}</p>
                </div>
              )}
              <div>
                <p className="text-gray-500">Requested date</p>
                <p className="font-medium">{formatDateTime(loan.requestedAt)}</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
