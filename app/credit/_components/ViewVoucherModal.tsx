/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { LoanApplication } from "@/app/services/traderService";
import { formatDateTime } from "@/lib/reusableFunctions";

interface ViewVoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  loan: LoanApplication;
}

const statusColor = (status: string) => {
  switch (status) {
    case "APPROVED": return "bg-green-100 text-green-800";
    case "PENDING": return "bg-yellow-100 text-yellow-800";
    case "EXPIRED": return "bg-red-100 text-red-800";
    case "USED": return "bg-blue-100 text-blue-800";
    default: return "bg-gray-100 text-gray-800";
  }
};

export function ViewVoucherModal({ isOpen, onClose, loan }: ViewVoucherModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg border-2 border-green-600 max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center">Loan & Voucher Details</DialogTitle>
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
                <p className="text-gray-500">Requested Amount</p>
                <p className="font-medium">{loan.requestedAmount?.toLocaleString()} RWF</p>
              </div>
              <div>
                <p className="text-gray-500">Approved Amount</p>
                <p className="font-medium">{loan.approvedAmount?.toLocaleString()} RWF</p>
              </div>
              <div>
                <p className="text-gray-500">Purpose</p>
                <p className="font-medium">{loan.purpose}</p>
              </div>
              <div>
                <p className="text-gray-500">Repayment Days</p>
                <p className="font-medium">{loan.repaymentDays} days</p>
              </div>
              {loan.disbursementDate && (
                <div>
                  <p className="text-gray-500">Disbursement Date</p>
                  <p className="font-medium">{formatDateTime(loan.disbursementDate)}</p>
                </div>
              )}
              {loan.repaymentDueDate && (
                <div>
                  <p className="text-gray-500">Repayment Due</p>
                  <p className="font-medium">{formatDateTime(loan.repaymentDueDate)}</p>
                </div>
              )}
              <div>
                <p className="text-gray-500">Requested date</p>
                <p className="font-medium">{formatDateTime(loan.createdAt)}</p>
              </div>
            </div>
          </div>

          {/* Vouchers */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-gray-700">
              Voucher
            </h3>
            {loan.vouchers && loan.vouchers.length > 0 ? (
              loan.vouchers.map((voucher: any) => (
                <div key={voucher.id} className="border rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-mono font-semibold text-green-700">{voucher.voucherCode}</p>
                    <Badge className={statusColor(voucher.status)}>{voucher.status}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-gray-500">Credit Limit</p>
                      <p className="font-medium">{voucher.creditLimit?.toLocaleString()} {voucher.currency}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Used Credit</p>
                      <p className="font-medium">{voucher.usedCredit?.toLocaleString()} {voucher.currency}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Remaining Credit</p>
                      <p className="font-medium">{voucher.remainingCredit?.toLocaleString()} {voucher.currency}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Commission</p>
                      <p className="font-medium">{voucher.commission?.toLocaleString()} {voucher.currency}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Issued Date</p>
                      <p className="font-medium">{formatDateTime(voucher.issuedDate)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Expiry Date</p>
                      <p className="font-medium">{formatDateTime(voucher.expiryDate)}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-500 text-center py-4">No vouchers found</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
