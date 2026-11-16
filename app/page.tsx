/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  CircleCheckBig,
} from "lucide-react";
import {
  traderService,
  type TraderWallet,
  type TraderTransaction,
} from "@/app/services/traderService";
import { Skeleton } from "@/components/ui/skeleton";
import { TopUpModal } from "./_components/TopUpModal";
import { WithdrawModal } from "./_components/WithdrawModal";
import { WithdrawRequests } from "./_components/WithdrawRequests";
import toast from "react-hot-toast";
import { formatDateTime } from "@/lib/reusableFunctions";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { setToken } from "./hooks/axiosClient";
import Image from "next/image";

function TokenHandler() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      const secureAttribute = process.env.NODE_ENV === "production" ? "secure;" : "";
      document.cookie = `auth-token=${encodeURIComponent(token)}; path=/; max-age=86400; ${secureAttribute} samesite=lax`;
      localStorage.setItem("auth-token", token);
      setToken(token);
      const url = new URL(window.location.href);
      url.searchParams.delete("token");
      window.history.replaceState({}, "", url.toString());
    }
  }, [searchParams]);

  return null;
}

function TraderWalletCard({
  wallet,
  onTopUp,
  onWithdraw,
}: {
  wallet: TraderWallet;
  onTopUp: () => void;
  onWithdraw: () => void;
}) {
  const holderName = wallet.trader?.username || wallet.trader?.email || "Trader Account";

  return (
    <div className="space-y-4">
      <div className="relative min-h-[258px] w-full overflow-hidden rounded-[26px] bg-gradient-to-br from-[#0F7A3E] via-[#0B4D2C] to-[#0B2E1F] p-6 text-white shadow-2xl sm:p-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute -bottom-28 right-16 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute -bottom-24 -left-20 h-52 w-52 rounded-full bg-white/5" />
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-white">
              <Image src="/food-bundles-logo.png" alt="Food Bundles" width={26} height={26} className="h-[26px] w-auto" />
            </span>
            <div>
              <p className="fb-display text-sm font-bold uppercase tracking-[0.24em]">Food Bundles</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/60">Trader Wallet</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-white/70">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-6 w-6 rotate-180">
              <path d="M6 8.32a7.43 7.43 0 0 1 0 7.36" /><path d="M9.46 6.21a11.76 11.76 0 0 1 0 11.58" /><path d="M12.91 4.1a15.91 15.91 0 0 1 0 15.8" /><path d="M16.37 2a20.16 20.16 0 0 1 0 20" />
            </svg>
            <div className="grid h-9 w-12 grid-cols-2 gap-px rounded bg-yellow-300/90 p-1">
              {[...Array(4)].map((_, index) => <div key={index} className="rounded-sm bg-yellow-600/50" />)}
            </div>
          </div>
        </div>
        <div className="relative mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/60">Available Balance</p>
            <p className="fb-display mt-2 text-3xl font-bold tracking-[-0.5px] sm:text-4xl">{wallet.availableBalance.toLocaleString()}<span className="ml-2 text-base font-normal text-white/65">{wallet.currency}</span></p>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-right sm:grid-cols-3">
            <div><p className="text-[9px] uppercase tracking-wider text-white/55">Current</p><p className="mt-1 text-sm font-semibold">{wallet.balance.toLocaleString()} {wallet.currency}</p></div>
            <div><p className="text-[9px] uppercase tracking-wider text-white/55">Deposited</p><p className="mt-1 text-sm font-semibold">{wallet.totalDeposited.toLocaleString()} {wallet.currency}</p></div>
            <div><p className="text-[9px] uppercase tracking-wider text-white/55">Transactions</p><p className="mt-1 text-sm font-semibold">{wallet._count?.transactions || 0}</p></div>
          </div>
        </div>
        <div className="relative mt-7 flex items-end justify-between border-t border-white/15 pt-4">
          <div><p className="text-[9px] uppercase tracking-wider text-white/55">Account Holder</p><p className="mt-1 max-w-[260px] truncate text-sm font-semibold">{holderName}</p></div>
          <div className="text-right"><p className="text-[9px] uppercase tracking-wider text-white/55">Commission Rate</p><p className="mt-1 text-sm font-semibold">{wallet.commission || 0}%</p></div>
          <span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${wallet.isActive ? "bg-green-300/20 text-green-100" : "bg-red-300/20 text-red-100"}`}>{wallet.isActive ? "Active" : "Inactive"}</span>
        </div>
      </div>
      <div className="flex gap-3">
        <Button size="lg" onClick={onTopUp} className="flex-1"><Plus className="mr-1 h-4 w-4" />Top up wallet</Button>
        <Button size="lg" variant="outline" className="flex-1" onClick={onWithdraw}><ArrowDownRight className="mr-1 h-4 w-4" />Withdraw</Button>
      </div>
    </div>
  );
}

export default function TraderDashboardPage() {
  const [wallet, setWallet] = useState<TraderWallet | null>(null);
  const [transactions, setTransactions] = useState<TraderTransaction[]>([]);
  const [transactionsPagination, setTransactionsPagination] = useState({
    page: 1,
    limit: 30,
    total: 0,
    totalPages: 0
  });
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [delegationStatus, setDelegationStatus] = useState<string | null>(null);

  const fetchWallet = async () => {
    try {
      const response = await traderService.getWallet();
      setWallet(response.data);
    } catch (error: any) {
      if (error.response?.status === 404) {
        setWallet(null);
      } else {
        console.error("Failed to fetch wallet:", error);
      }
    }
  };

  const fetchDelegationStatus = async () => {
    try {
      const response = await traderService.getDelegationStatus();
      setDelegationStatus(response.data?.status || response.data?.delegationStatus);
    } catch (error) {
      console.error("Failed to fetch delegation status:", error);
    }
  };

  const fetchTransactions = async (page = 1) => {
    setTransactionsLoading(true);
    try {
      const response = await traderService.getTransactions({ 
        limit: transactionsPagination.limit, 
        page 
      });
      setTransactions(response.data);
      setTransactionsPagination({
        ...transactionsPagination,
        page: response.pagination.page,
        total: response.pagination.total,
        totalPages: response.pagination.totalPages
      });
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    } finally {
      setTransactionsLoading(false);
    }
  };

  const createWallet = async () => {
    setCreating(true);
    try {
      await traderService.createWallet();
      toast.success("Wallet created successfully");
      await fetchWallet();
    } catch (error) {
      console.error("Failed to create wallet:", error);
      toast.error("Failed to create wallet");
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        await Promise.all([
          fetchWallet(),
          fetchTransactions(1),
          fetchDelegationStatus(),
        ]);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

    const getReadableTransactionText = (tx: TraderTransaction) => {
      const amount = Math.abs(tx.amount).toLocaleString();
      const currency = "RWF";
      const desc = tx.description.toLowerCase();

      if (desc.includes("commission")) {
        const voucherCode = tx.description.split(" ").pop();
        return `You earned a commission of ${amount} ${currency} from voucher ${voucherCode}`;
      }

      if (desc.includes("loan")) {
        return `A Credit of ${amount} ${currency} was approved and deducted from your wallet`;
      }

      if (desc.includes("withdraw")) {
        return `Withdraw request: ${amount} ${currency} from ${tx.withdrawType?.toLowerCase() || "balance"}`;
      }

      if (tx.amount > 0) {
        return `You received ${amount} ${currency}`;
      }

      return `You spent ${amount} ${currency}`;
    };

  if (loading) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <Skeleton className="h-6 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <Card className="lg:col-span-2">
            <CardHeader><Skeleton className="h-5 w-32" /></CardHeader>
            <CardContent>
              <Skeleton className="h-56 w-full rounded-xl" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><Skeleton className="h-5 w-24" /></CardHeader>
            <CardContent className="space-y-4">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-[#F6F9F7] rounded-lg">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader><Skeleton className="h-5 w-32" /></CardHeader>
          <CardContent className="space-y-3">
            {[...Array(3)].map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-lg" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <Suspense fallback={null}>
        <TokenHandler />
      </Suspense>
      <div className="px-4 pb-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-[15px] text-[#4A6358]">
          Your wallet, the credit you give customers and the commission you earn.
        </p>
        {delegationStatus === "APPROVED" && (
          <Link href="/settings/manage">
            <Button className="relative flex items-center gap-2">
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D048] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#00A43A]"></span>
              </span>
              Accept Delegation
              <CircleCheckBig />
            </Button>
          </Link>
        )}
      </div>

      {/* Wallet Management Section */}
      {!wallet ? (
        <Card className="mb-4">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#E3F3E8]">
              <Wallet className="h-8 w-8 text-[#007A35]" />
            </div>
            <CardTitle>Create Your Wallet</CardTitle>
            <p className="text-[#4A6358]">
              You need to create a wallet to start managing your funds
            </p>
          </CardHeader>
          <CardContent className="text-center">
            <Button
              onClick={createWallet}
              disabled={creating}
              className="bg-[#0B2E1F] hover:bg-[#0F5C36]"
            >
              {creating ? "Creating..." : "Create Wallet"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-4">
          {/* Wallet Balance Card */}
          <Card className="lg:col-span-2">
            <CardContent className="p-4 sm:p-5">
              <TraderWalletCard
                wallet={wallet}
                onTopUp={() => setShowTopUpModal(true)}
                onWithdraw={() => setShowWithdrawModal(true)}
              />
            </CardContent>
          </Card>

          {/* Commission Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-[18px]">Commission</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#F6F9F7] p-3.5">
                  <p className="m-0 text-[12px] font-bold uppercase tracking-[0.6px] text-[#4A6358]">Rate</p>
                  <p className="fb-display m-0 mt-1 text-[24px] font-bold text-[#0B2E1F]">{wallet?.commission || 0}%</p>
                </div>
                <div className="rounded-xl bg-[#F6F9F7] p-3.5">
                  <p className="m-0 text-[12px] font-bold uppercase tracking-[0.6px] text-[#4A6358]">Orders</p>
                  <p className="fb-display m-0 mt-1 text-[24px] font-bold text-[#0B2E1F]">{wallet?.totalVouchersCount || 0}</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[#EFFAF3] px-4 py-3">
                <span className="text-[14px] text-[#2E4A3B]">Total commission</span>
                <span className="text-[15px] font-bold text-[#007A35]">
                  {(wallet?.commissionEarned || 0).toLocaleString()} RWF
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[#FFF4DD] px-4 py-3">
                <span className="text-[14px] text-[#2E4A3B]">Pending commission</span>
                <span className="text-[15px] font-bold text-[#9A6400]">*** RWF</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <WithdrawRequests />

        <Card className="lg:col-span-2 h-96">
          <CardHeader className="py-3">
            <CardTitle className="text-[18px]">Account transactions</CardTitle>
          </CardHeader>
          <CardContent className="h-full flex flex-col pt-0">
            <div
              className="flex-1 overflow-y-auto pr-2"
              style={{ maxHeight: "280px" }}
            >
              {transactionsLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-4 border-b animate-pulse"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                        <div>
                          <div className="h-4 bg-gray-200 rounded w-32 mb-1"></div>
                          <div className="h-3 bg-gray-200 rounded w-20"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : transactions.length > 0 ? (
                <div className="space-y-2">
                  {transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-4 border-b hover:bg-[#F6F9F7] transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2 rounded-full ${
                            tx.amount > 0 ? "bg-[#E3F3E8]" : "bg-red-100"
                          }`}
                        >
                          {tx.amount > 0 ? (
                            <ArrowUpRight className="h-4 w-4 text-[#007A35]" />
                          ) : (
                            <ArrowDownRight className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#0B2E1F]">
                            {getReadableTransactionText(tx)}
                          </p>
                          <div className="flex mt-1 gap-4">
                            <p className="text-xs text-[#4A6358]">
                              {formatDateTime(tx.createdAt)}
                            </p>
                            <p className="text-xs text-[#4A6358] capitalize">
                              {tx.status.toLowerCase()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[#4A6358]">
                  <Wallet className="h-12 w-12 mx-auto mb-4 text-[#C5D1C6]" />
                  <p>No transactions yet</p>
                </div>
              )}
            </div>

            {/* Pagination */}
            {transactionsPagination.totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t mt-4">
                <div className="text-sm text-[#4A6358]">
                  Showing{" "}
                  {(transactionsPagination.page - 1) *
                    transactionsPagination.limit +
                    1}{" "}
                  to{" "}
                  {Math.min(
                    transactionsPagination.page * transactionsPagination.limit,
                    transactionsPagination.total,
                  )}{" "}
                  of {transactionsPagination.total} transactions
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      fetchTransactions(transactionsPagination.page - 1)
                    }
                    disabled={
                      transactionsPagination.page <= 1 || transactionsLoading
                    }
                  >
                    Previous
                  </Button>
                  <span className="text-sm px-3 py-1 bg-[#F6F9F7] rounded">
                    {transactionsPagination.page} of{" "}
                    {transactionsPagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      fetchTransactions(transactionsPagination.page + 1)
                    }
                    disabled={
                      transactionsPagination.page >=
                        transactionsPagination.totalPages || transactionsLoading
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <TopUpModal
        isOpen={showTopUpModal}
        onClose={() => setShowTopUpModal(false)}
        onSuccess={() => {
          setShowTopUpModal(false);
          fetchWallet();
          fetchTransactions();
        }}
      />

      <WithdrawModal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        onSuccess={() => {
          setShowWithdrawModal(false);
          fetchWallet();
          fetchTransactions();
        }}
      />
    </div>
    </>
  );
}
