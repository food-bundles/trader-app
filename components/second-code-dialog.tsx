"use client";

import { useState } from "react";
import { createRoot } from "react-dom/client";
import { ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AskSecondCode } from "@/lib/second-code";

const SUPPORT = "https://wa.me/250796897823";

function SecondCodeDialog({ problem, onAnswer }: { problem?: string; onAnswer: (code: string | null) => void }) {
  const [backup, setBackup] = useState(false);
  const [code, setCode] = useState("");

  const typed = (value: string) => {
    if (backup) return setCode(value);
    const digits = value.replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    if (digits.length === 6) onAnswer(digits);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onAnswer(null)}>
      <DialogContent className="z-[200] bg-white sm:max-w-sm" onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[16px]">
            <ShieldCheck className="h-5 w-5 text-[#007A35]" aria-hidden />
            Two-step login
          </DialogTitle>
          <DialogDescription className="text-[14px]">
            {backup ? "Enter one of the backup codes you saved." : "Enter the 6-digit code from your authenticator app."}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (code.trim()) onAnswer(code.trim());
          }}
        >
          <label htmlFor="second-code" className="block text-[14px] font-medium text-[#0B2E1F]">
            {backup ? "Backup code" : "Code"}
          </label>
          <Input
            key={backup ? "backup" : "app"}
            id="second-code"
            value={code}
            onChange={(event) => typed(event.target.value)}
            inputMode={backup ? "text" : "numeric"}
            autoComplete="one-time-code"
            autoFocus
            aria-invalid={Boolean(problem)}
            aria-describedby={problem ? "second-code-problem" : undefined}
            className="h-12 text-center text-[20px] tracking-[0.2em]"
          />
          {problem && (
            <p id="second-code-problem" role="alert" className="m-0 text-[14px] text-red-600">
              {problem}
            </p>
          )}
          <Button type="submit" className="h-11 w-full bg-[#0B2E1F] text-white hover:bg-[#0F5C36]" disabled={!code.trim()}>
            Sign in
          </Button>
        </form>

        <div className="flex flex-wrap justify-between gap-2 text-[14px] font-bold text-[#007A35]">
          <button
            type="button"
            className="min-h-11 cursor-pointer"
            onClick={() => {
              setBackup(!backup);
              setCode("");
            }}
          >
            {backup ? "Use the authenticator app" : "Use a backup code"}
          </button>
          <a href={SUPPORT} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            I lost my phone
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Opens the code screen on top of any page, and removes it when answered. */
export const askSecondCode: AskSecondCode = ({ problem }) =>
  new Promise((resolve) => {
    const place = document.body.appendChild(document.createElement("div"));
    const root = createRoot(place);
    let answered = false;
    root.render(
      <SecondCodeDialog
        problem={problem}
        onAnswer={(code) => {
          if (answered) return;
          answered = true;
          resolve(code);
          setTimeout(() => {
            root.unmount();
            place.remove();
          });
        }}
      />,
    );
  });
