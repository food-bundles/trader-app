/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { traderService } from "@/app/services/traderService";
import { authService } from "@/app/services/authService";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function WithdrawModal({ isOpen, onClose, onSuccess }: WithdrawModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    withdrawType: "BALANCE" as "BALANCE" | "COMMISSION",
    paymentMethod: "",
    accountNumber: "",
    accountName: "",
  });
  const [userPhone, setUserPhone] = useState("");

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await authService.getCurrentUser();
        const username = response?.user?.username || response?.user?.name || "";
        const phone = response?.user?.phone || response?.user?.phoneNumber || "";
        if (username) {
          setFormData(prev => ({ ...prev, accountName: username }));
        }
        if (phone) {
          setUserPhone(phone);
        }
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      }
    };

    if (isOpen) {
      fetchUserData();
    }
  }, [isOpen]);

  const handlePaymentMethodChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      paymentMethod: value,
      accountNumber: value === "momo" || value === "momopay" ? userPhone : ""
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (!formData.paymentMethod || !formData.accountNumber || !formData.accountName) {
      toast.error("Please fill all required fields");
      return;
    }

    setLoading(true);
    try {
      const response = await traderService.requestWithdrawal({
        amount: parseFloat(formData.amount),
        withdrawType: formData.withdrawType,
        paymentMethod: formData.paymentMethod,
        accountNumber: formData.accountNumber,
        accountName: formData.accountName,
      });

      console.log("Withdrawal response:", response);
      toast.success(response.message || "Withdrawal request submitted successfully");
      setFormData({
        amount: "",
        withdrawType: "BALANCE",
        paymentMethod: "",
        accountNumber: "",
        accountName: "",
      });
      onClose();
      onSuccess();
    } catch (error: any) {
      console.error("Withdrawal error:", error);
      const errorMessage = error.response?.data?.message || error.message || "Failed to submit withdrawal request";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-2 border-green-600">
        <DialogHeader>
          <DialogTitle className="text-center font-bold">Withdraw Funds</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="withdrawType">Withdraw type</Label>
            <Select
              value={formData.withdrawType}
              onValueChange={(value: "BALANCE" | "COMMISSION") =>
                setFormData({ ...formData, withdrawType: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BALANCE">Balance</SelectItem>
                <SelectItem value="COMMISSION">Commission</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount (RWF)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="Enter amount"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentMethod">Payment Method</Label>
            <Select
              value={formData.paymentMethod}
              onValueChange={handlePaymentMethodChange}
            >
              <SelectTrigger className={`w-full h-10 ${
                formData.paymentMethod === "momo" ? "text-[#007A35]" :
                formData.paymentMethod === "momopay" ? "text-[#007A35]" :
                formData.paymentMethod === "bank" ? "text-blue-600" : ""
              }`}>
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="momo">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#E3F3E8] text-[#0B2E1F]">
                    MoMo
                  </span>
                </SelectItem>
                <SelectItem value="momopay">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#E3F3E8] text-[#0B2E1F]">
                    MoMo Pay
                  </span>
                </SelectItem>
                <SelectItem value="bank">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Bank Account
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="accountNumber">
              {formData.paymentMethod === "bank" ? "Bank Account Number" : "Phone Number"}
            </Label>
            <Input
              id="accountNumber"
              placeholder={
                formData.paymentMethod === "bank" 
                  ? "e.g., 000000000000000" 
                  : formData.paymentMethod === "momo" || formData.paymentMethod === "momopay"
                  ? "e.g., 0781632401"
                  : "Select payment method first"
              }
              value={formData.accountNumber}
              onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
              required
              disabled={!formData.paymentMethod}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-[#0B2E1F] hover:bg-[#0F5C36]">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
