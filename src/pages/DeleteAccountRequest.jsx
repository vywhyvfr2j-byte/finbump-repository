import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import BrandLogo from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, CheckCircle2, Trash2 } from "lucide-react";

const ALL_DATA_ITEMS = [
  "Your profile, preferences, and paired partner link",
  "Every person and pet you added, with their details",
  "All acts of support and their completion history",
  "Events, milestones, special dates, and memory moments",
  "Gift ideas, budgets, notes, trips, and meal plans",
];

const PARTIAL_EXAMPLES = [
  "All my memory moments and their photos",
  "Everything I saved about one person",
  "My notes, but keep my people and reminders",
];

// Public page (no sign-in needed): the data-deletion link people can use from a
// store listing, a privacy policy, or an email. It can ask for part of their
// data while keeping the account, or for the whole account. Signed-in users can
// also delete individual items, or the whole account, from Settings.
export default function DeleteAccountRequest() {
  const [scope, setScope] = useState("partial");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  // A deletion request has to come from the account's own owner, so the page
  // signs them in first and fills in the email the function verifies.
  useEffect(() => {
    let cancelled = false;
    base44.auth
      .me()
      .then((me) => {
        if (cancelled) return;
        setUser(me);
        setEmail(me?.email || "");
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isPartial = scope === "partial";

  if (checking) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6  text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-start justify-center px-5 py-10">
        <div className="w-full max-w-[440px]">
          <div className="text-center mb-6">
            <BrandLogo size={48} className="mx-auto mb-3" />
            <h1 className="font-display text-2xl font-semibold leading-tight">
              Delete your data
            </h1>
            <p className="text-sm text-muted-foreground mt-2 mb-5">
              Sign in to the account you want deleted. We verify it is yours before
              anything is erased.
            </p>
            <Button asChild className="w-full h-11 font-medium">
              <Link to="/login?returnTo=%2Fdelete-account">Sign in</Link>
            </Button>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-6">
            <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (isPartial && !note.trim()) {
      setError("Tell us which data you would like deleted.");
      return;
    }
    setLoading(true);
    try {
      const res = await base44.functions.invoke("request-account-deletion", {
        email: email.trim(),
        note: note.trim(),
        scope,
      });
      if (res?.data?.error) {
        setError(res.data.error);
        return;
      }
      setSent(true);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.message ||
          "Could not send your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSent(false);
    setNote("");
    setError("");
  };

  return (
    <div className="min-h-[100dvh] bg-background flex items-start justify-center px-5 py-10">
      <div className="w-full max-w-[440px]">
        <div className="text-center mb-6">
          <BrandLogo size={48} className="mx-auto mb-3" />
          <h1 className="font-display text-2xl font-semibold leading-tight">
            Delete your data
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            Ask us to erase some of what you've saved, or everything including your
            account. You're signed in, so we know the request is yours.
          </p>
        </div>

        {sent ? (
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3 text-center shadow-card">
            <CheckCircle2 className="mx-auto text-success" size={28} />
            <p className="text-sm font-medium">Your request has been received</p>
            <p className="text-sm text-muted-foreground">
              {isPartial
                ? "We'll delete the data you asked for within 30 days and confirm by email. Your account stays open."
                : "We'll delete the account and its associated data within 30 days and confirm by email."}
              {email.trim() ? (
                <>
                  {" "}
                  Request for <span className="font-medium text-foreground">{email.trim()}</span>.
                </>
              ) : null}
            </p>
            <div className="flex flex-col items-center gap-2 pt-1">
              <button
                type="button"
                onClick={resetForm}
                className="text-sm text-primary font-medium hover:underline min-h-[2.75rem]"
              >
                Make another request
              </button>
              <Link to="/login" className="text-sm text-muted-foreground hover:underline">
                Back to sign in
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-5 shadow-card space-y-4">
            <div className="space-y-2">
              <Label>What would you like us to delete?</Label>
              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={() => setScope("partial")}
                  className={`text-left rounded-xl border p-3  ${
                    isPartial
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-secondary/40"
                  }`}
                >
                  <p className="text-sm font-medium">Some of my data</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Your account stays open. Choose what goes below.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setScope("all")}
                  className={`text-left rounded-xl border p-3  ${
                    !isPartial
                      ? "border-destructive bg-destructive/5"
                      : "border-border hover:bg-secondary/40"
                  }`}
                >
                  <p className="text-sm font-medium">My whole account and all data</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Everything is erased and you won't be able to sign in.
                  </p>
                </button>
              </div>
            </div>

            {isPartial ? (
              <div className="rounded-xl bg-secondary/30 border border-border p-3">
                <p className="text-xs text-muted-foreground">For example:</p>
                <ul className="mt-1 space-y-1">
                  {PARTIAL_EXAMPLES.map((item) => (
                    <li key={item} className="text-xs text-muted-foreground flex gap-2">
                      <span className="text-accent">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-xl bg-destructive/5 border border-destructive/20 p-3">
                <p className="text-sm font-medium text-destructive flex items-center gap-2">
                  <Trash2 size={15} /> This permanently removes:
                </p>
                <ul className="mt-2 space-y-1">
                  {ALL_DATA_ITEMS.map((item) => (
                    <li key={item} className="text-xs text-muted-foreground flex gap-2">
                      <span className="text-destructive">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="delete-email">Email address on your account</Label>
                <Input
                  id="delete-email"
                  type="email"
                  value={email}
                  readOnly
                  className="h-11 bg-muted"
                />
                <p className="text-xs text-muted-foreground">
                  The account you're signed in to. The request is filed for this
                  account only.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="delete-note">
                  {isPartial ? "Which data should we delete?" : "Anything we should know? (optional)"}
                </Label>
                <Textarea
                  id="delete-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={4}
                  required={isPartial}
                  placeholder={
                    isPartial
                      ? "Be as specific as you can — what to erase, and what to keep."
                      : "Optional"
                  }
                />
              </div>
              <Button
                type="submit"
                variant={isPartial ? "default" : "destructive"}
                className="w-full h-11 font-medium"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 " />
                    Sending…
                  </>
                ) : isPartial ? (
                  "Request data deletion"
                ) : (
                  "Request account deletion"
                )}
              </Button>
            </form>

            <p className="text-xs text-muted-foreground text-center">
              Signed in? Remove single items yourself, or delete the whole account in
              Settings → Delete account.
            </p>
          </div>
        )}

        <p className="text-center text-xs text-muted-foreground mt-6">
          <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
          {" · "}
          <Link to="/login" className="text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}