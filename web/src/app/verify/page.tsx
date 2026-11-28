"use client";

import { Suspense, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Turnstile } from "@marsidev/react-turnstile";
import type { TurnstileInstance } from "@marsidev/react-turnstile";
import { config } from "@/config/env";
import { Button } from "@/components/ui/button";

function VerifyContent() {
    const searchParams = useSearchParams();
    const turnstileRef = useRef<TurnstileInstance | null>(null);

    const sitekey = (
        searchParams.get("sitekey") ||
        config.turnstileSitekey ||
        ""
    ).trim();
    const stateParam = (searchParams.get("state") || "").trim();

    const [status, setStatus] = useState<"ready" | "verified" | "error">(
        sitekey ? "ready" : "error",
    );
    const [errorMessage, setErrorMessage] = useState<string>(
        sitekey ? "" : "Turnstile sitekey is not configured.",
    );
    const [redirectUrl, setRedirectUrl] = useState<string>("");

    const handleSuccess = (token: string) => {
        const params = new URLSearchParams({ token });
        if (stateParam) {
            params.set("state", stateParam);
        }
        const deepLink = `quartzdrive://auth?${params.toString()}`;
        setRedirectUrl(deepLink);
        setStatus("verified");
        setErrorMessage("");
        window.location.href = deepLink;
    };

    const handleRetry = () => {
        setStatus("ready");
        setErrorMessage("");
        turnstileRef.current?.reset();
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
            <div className="w-full max-w-sm rounded-2xl border bg-card text-card-foreground p-6 shadow-xl space-y-5">
                <div className="space-y-1">
                    <h1 className="text-base font-semibold tracking-tight">
                        Human Verification
                    </h1>
                    <p className="text-xs text-muted-foreground">
                        Verify to sign in to Quartz Drive
                    </p>
                </div>

                {status === "verified" ? (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center space-y-3">
                        <p className="text-sm font-medium text-emerald-500">
                            Verification complete
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Returning to Quartz Drive…
                        </p>
                        {redirectUrl && (
                            <Button asChild size="sm">
                                <a href={redirectUrl}>Open Quartz Drive</a>
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {sitekey && (
                            <div className="flex justify-center">
                                <Turnstile
                                    ref={turnstileRef}
                                    siteKey={sitekey}
                                    onSuccess={handleSuccess}
                                    onExpire={() => {
                                        setStatus("error");
                                        setErrorMessage(
                                            "Verification expired. Please try again.",
                                        );
                                    }}
                                    onError={() => {
                                        setStatus("error");
                                        setErrorMessage(
                                            "Verification failed. Please retry.",
                                        );
                                    }}
                                />
                            </div>
                        )}

                        {errorMessage && (
                            <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive flex items-center justify-between gap-2">
                                <span>{errorMessage}</span>
                                {sitekey && (
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        onClick={handleRetry}
                                    >
                                        Retry
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function VerifyPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-background text-muted-foreground flex items-center justify-center text-sm">
                    Loading verification…
                </div>
            }
        >
            <VerifyContent />
        </Suspense>
    );
}
