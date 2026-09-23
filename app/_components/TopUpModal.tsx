/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { traderService } from "@/app/services/traderService";
import { paymentMethodService } from "@/app/services/paymentMethodService";
import {toast} from "sonner";
import { Loader2, Smartphone, RefreshCcw, CheckCircle2, ExternalLink } from "lucide-react";

interface PaymentMethod {
  id: string;
  name: string;
  description: string;
}

interface TopUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (redirectUrl?: string) => void;
}

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_ATTEMPTS = 36;

export function TopUpModal({ isOpen, onClose, onSuccess }: TopUpModalProps) {
  const [loading, setLoading] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [stage, setStage] = useState<"form" | "pending">("form");
  const [transactionId, setTransactionId] = useState("");
  const [redirectUrl, setRedirectUrl] = useState("");
  const [notice, setNotice] = useState("");
  const [checking, setChecking] = useState(false);
  const [pollActive, setPollActive] = useState(false);
  const checkInFlight = useRef(false);
  const attempts = useRef(0);
  const [formData, setFormData] = useState({
    amount: "",
    paymentMethodId: "",
    phoneNumber: "",
    description: "",
  });

  useEffect(() => {
    const fetchPaymentMethods = async () => {
      try {
        const response = await paymentMethodService.getActivePaymentMethods();
        if (response.data) {
          const filteredMethods = response.data.filter((method: PaymentMethod) => 
            ['MOBILE_MONEY', 'CARD'].includes(method.name)
          );
          setPaymentMethods(filteredMethods);
        }
      } catch (error) {
        console.error('Failed to fetch payment methods:', error);
      }
    };

    if (isOpen) {
      fetchPaymentMethods();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setStage("form");
      setTransactionId("");
      setRedirectUrl("");
      setNotice("");
      setPollActive(false);
      attempts.current = 0;
      setFormData({
        amount: "",
        paymentMethodId: "",
        phoneNumber: "",
        description: "",
      });

      try {
        const raw = localStorage.getItem("fb_trader_pending_topup");
        if (raw) {
          const pending = JSON.parse(raw);
          if (pending?.txId) {
            setTransactionId(pending.txId);
            setRedirectUrl(pending.redirectUrl || "");
            setNotice(
              "Resuming your card payment. Complete it on Flutterwave's page — your wallet is topped up automatically once confirmed."
            );
            setStage("pending");
            setPollActive(true);
          }
        }
      } catch (e) {
        console.warn(e);
      }
    }
  }, [isOpen]);

  const performCheck = async () => {
    if (!transactionId || checkInFlight.current) return;
    checkInFlight.current = true;
    setChecking(true);
    try {
      const res = await traderService.verifyTopUp(transactionId);
      const data = res?.data;
      if (data?.verified || data?.success) {
        attempts.current = 0;
        setPollActive(false);
        try {
          localStorage.removeItem("fb_trader_pending_topup");
        } catch (e) {
          console.warn(e);
        }
        toast.success(`Top-up of ${formData.amount} RWF confirmed! Your wallet has been updated.`);
        onSuccess();
      } else if (data?.status === "failed") {
        attempts.current = 0;
        setPollActive(false);
        toast.error("Payment failed. Please try again.");
        handleClose();
      } else {
        setNotice(
          data?.message || "Payment not yet confirmed. Waiting for confirmation..."
        );
      }
    } catch (error: any) {
      console.error("Verify top-up error:", error);
      setNotice("Could not check payment status. Trying again...");
    } finally {
      checkInFlight.current = false;
      setChecking(false);
    }
  };

  useEffect(() => {
    if (!pollActive || stage !== "pending" || !transactionId) return;
    const id = setInterval(() => {
      attempts.current += 1;
      if (attempts.current > MAX_POLL_ATTEMPTS) {
        setPollActive(false);
        setNotice("We're still waiting for confirmation from your payment provider. Use \"I've Paid — Check Status\" once you've completed the payment.");
        return;
      }
      performCheck();
    }, POLL_INTERVAL_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pollActive, stage, transactionId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (!formData.paymentMethodId) {
      toast.error("Please select a payment method");
      return;
    }

    const selectedMethod = paymentMethods.find(method => method.id === formData.paymentMethodId);
    if (selectedMethod?.name === "MOBILE_MONEY" && !formData.phoneNumber) {
      toast.error("Phone number is required for mobile money");
      return;
    }

    setLoading(true);
    try {
      const response = await traderService.topUpWallet({
        amount: Number(formData.amount),
        paymentMethodId: formData.paymentMethodId,
        phoneNumber: selectedMethod?.name === "MOBILE_MONEY" ? formData.phoneNumber : undefined,
        description: formData.description || "Wallet top-up",
      });

      if (response.success || response.data) {
        const transaction = response.data?.transaction;
        const redirectUrl = response.data?.redirectUrl;
        setTransactionId(transaction?.id || "");
        attempts.current = 0;

        setRedirectUrl(redirectUrl || "");

        if (redirectUrl && transaction?.id) {
          try {
            localStorage.setItem(
              "fb_trader_pending_topup",
              JSON.stringify({ txId: transaction.id, redirectUrl })
            );
          } catch (e) {
            console.warn(e);
          }
        }

        if (selectedMethod?.name === "CARD") {
          if (redirectUrl) {
            setNotice("Tap Continue below to open Flutterwave's secure payment page. Your wallet is topped up automatically once payment is confirmed.");
          } else {
            setNotice("Payment link was not generated. Checking payment status...");
          }
        } else {
          if (redirectUrl) {
            setNotice("Connect the payment on the Flutterwave page below or approve it on your phone.");
          } else {
            setNotice(`A ${formData.amount} RWF payment request was sent to ${formData.phoneNumber}. Confirm it on your phone if prompted.`);
          }
        }

        setStage("pending");
        setPollActive(true);
      }
    } catch (error: any) {
      console.error("Top-up error:", error);
      toast.error(error.response?.data?.message || "Failed to initiate top-up");
    } finally {
      setLoading(false);
    }
  };

  const handleGoToPayment = () => {
    if (!redirectUrl) return;
    if (transactionId) {
      try {
        localStorage.setItem(
          "fb_trader_pending_topup",
          JSON.stringify({ txId: transactionId, redirectUrl })
        );
      } catch (e) {
        console.warn(e);
      }
    }
    // Redirect the user to Flutterwave's hosted payment page. The wallet is
    // topped up automatically once payment is confirmed.
    window.location.href = redirectUrl;
  };

  const handleClose = () => {
    setPollActive(false);
    attempts.current = 0;
    setStage("form");
    setTransactionId("");
    setRedirectUrl("");
    setNotice("");
    try {
      localStorage.removeItem("fb_trader_pending_topup");
    } catch (e) {
      console.warn(e);
    }
    onClose();
  };

  const selectedMethod = paymentMethods.find(method => method.id === formData.paymentMethodId);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {stage === "pending" ? "Confirming Payment" : "Top Up Digital Food Store Wallet"}
          </DialogTitle>
        </DialogHeader>
        
        {stage === "pending" ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-3">
              <Smartphone className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
              <p className="text-sm text-amber-800">{notice}</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              {checking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCcw className="h-4 w-4" />
              )}
              <span>
                {checking
                  ? "Checking payment status..."
                  : "Waiting for payment confirmation... Keep this window open."}
              </span>
            </div>
            {redirectUrl && (
              <button
                type="button"
                onClick={handleGoToPayment}
                className="w-full h-11 rounded-md flex items-center justify-center gap-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 transition-colors cursor-pointer"
              >
                <ExternalLink className="h-4 w-4" />
                Continue to Flutterwave Payment
              </button>
            )}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={checking}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={performCheck}
                disabled={checking}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                {checking ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" />Checking...</>
                ) : (
                  <><CheckCircle2 className="h-4 w-4 mr-2" />I've Paid — Check Status</>
                )}
              </Button>
            </div>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (RWF)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="Enter amount"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              min="1"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentMethod">Payment Method</Label>
            <Select
              value={formData.paymentMethodId}
              onValueChange={(value) => setFormData({ ...formData, paymentMethodId: value })}
            >
              <SelectTrigger className={`w-full ${
                paymentMethods.find(m => m.id === formData.paymentMethodId)?.name === "MOBILE_MONEY" ? "text-green-600" :
                paymentMethods.find(m => m.id === formData.paymentMethodId)?.name === "CARD" ? "text-purple-600" : ""
              }`}>
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                {paymentMethods.map((method) => (
                  <SelectItem key={method.id} value={method.id}>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      method.name === 'MOBILE_MONEY' ? 'bg-green-100 text-green-800' :
                      method.name === 'CARD' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {method.name === 'MOBILE_MONEY' ? 'MoMo' : 
                       method.name === 'CARD' ? 'Card' : method.description}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedMethod?.name === "MOBILE_MONEY" && (
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                type="tel"
                placeholder="250788123456"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                required
              />
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {loading ? "Processing..." : "Top Up"}
            </Button>
          </div>
        </form>
        )}
      </DialogContent>
    </Dialog>
  );
}