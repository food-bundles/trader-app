"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Eye, CheckCircle, Lock, Unlock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { ApproveLoanModal } from "./ApproveLoanModal";
import { ViewVoucherModal } from "./ViewVoucherModal";
import { LoanSession } from "@/app/services/traderService";

const ActionsCell = ({ loan }: { loan: LoanSession }) => {
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const canApprove = loan.status === "ACCEPTED";
  const canView = loan.status !== "ACCEPTED" && loan.status !== "REQUESTED";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={() => canApprove && setShowApproveModal(true)}
            disabled={!canApprove}
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            Approve
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!canView}
            onClick={() => canView && setShowVoucherModal(true)}
          >
            <Eye className="mr-2 h-4 w-4" />
            View
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ApproveLoanModal
        isOpen={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        loan={loan}
        onSuccess={() => {
          setShowApproveModal(false);
          window.location.reload();
        }}
      />
      <ViewVoucherModal
        isOpen={showVoucherModal}
        onClose={() => setShowVoucherModal(false)}
        loan={loan}
      />
    </>
  );
};

const statusColor = (status: string) => {
  switch (status) {
    case "REQUESTED":
      return "bg-yellow-100 text-yellow-800";
    case "ACCEPTED":
      return "bg-blue-100 text-blue-800";
    case "APPROVED_LOCKED":
      return "bg-violet-100 text-violet-800";
    case "ACTIVE":
    case "PARTIALLY_USED":
      return "bg-[#E3F3E8] text-[#0B2E1F]";
    case "REJECTED":
      return "bg-red-100 text-red-800";
    default:
      return "bg-[#F6F9F7] text-[#0B2E1F]";
  }
};

export const loanColumns: ColumnDef<LoanSession>[] = [
  {
    id: "index",
    header: "#",
    cell: ({ row }) => {
      return <span className="text-xs text-[#0B2E1F]">{row.index + 1}</span>;
    },
  },
  {
    accessorKey: "restaurant.name",
    header: "Restaurant",
    cell: ({ row }) => {
      const restaurant = row.original.restaurant;
      return (
        <div>
          <div className="font-medium">{restaurant.name}</div>
          <div className="text-sm text-[#4A6358]">{restaurant.email}</div>
        </div>
      );
    },
  },
  {
    accessorKey: "rrn",
    header: "RRN",
    cell: ({ row }) => {
      const rrn = row.original.rrn;
      return (
        <span className="font-mono text-xs bg-[#F6F9F7] px-2 py-0.5 rounded">
          {rrn}
        </span>
      );
    },
  },
  {
    accessorKey: "requestedAmount",
    header: "Requested Amount",
    cell: ({ row }) => {
      const amount = row.original.requestedAmount;
      return <span className="font-medium">{amount.toLocaleString()} RWF</span>;
    },
  },
  {
    accessorKey: "approvedAmount",
    header: "Approved Amount",
    cell: ({ row }) => {
      const amount = row.original.approvedAmount;
      if (!amount) return <span className="text-xs text-[#7A8E83]">—</span>;
      return (
        <span className="font-medium text-[#007A35]">
          {amount.toLocaleString()} RWF
        </span>
      );
    },
  },
  {
    accessorKey: "card.pan",
    header: "Card (PAN)",
    cell: ({ row }) => {
      const pan = row.original.card?.pan;
      if (!pan) return <span className="text-xs text-[#7A8E83]">—</span>;
      return (
        <span className="font-mono text-xs text-[#4A6358]">
          {pan.replace(/(.{4})/g, "$1 ").trim()}
        </span>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return <Badge className={statusColor(status)}>{status}</Badge>;
    },
  },
  {
    accessorKey: "requestedAt",
    header: "Date",
    cell: ({ row }) => {
      const date = row.original.requestedAt;
      return (
        <span className="text-xs text-[#4A6358]">
          {date ? new Date(date).toLocaleDateString() : "—"}
        </span>
      );
    },
  },
  {
    id: "lock",
    header: "Lock",
    cell: ({ row }) =>
      row.original.unlockStatus === "UNLOCKED" ? (
        <Unlock className="w-4 h-4 text-green-500" />
      ) : (
        <Lock className="w-4 h-4 text-gray-300" />
      ),
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <ActionsCell loan={row.original} />,
  },
];