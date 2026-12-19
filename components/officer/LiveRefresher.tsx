"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const POLL_MS = 5_000;
const SAFETY_POLL_MS = 30_000;

/**
 * Keeps the Live page current. With NEXT_PUBLIC_SUPABASE_URL/ANON_KEY set, it listens on the
 * Realtime "live-checkins" broadcast (sent by a trigger on check_ins; payload is only the event id)
 * and re-reads the page on the server. Without them, or if the channel fails, it polls.
 */
export function LiveRefresher({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"connecting" | "realtime" | "polling">("connecting");

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    let poll: ReturnType<typeof setInterval> | undefined;
    const startPolling = (ms: number) => {
      clearInterval(poll);
      poll = setInterval(() => router.refresh(), ms);
    };

    if (!url || !key) {
      setMode("polling");
      startPolling(POLL_MS);
      return () => clearInterval(poll);
    }

    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const channel = supabase
      .channel("live-checkins")
      .on("broadcast", { event: "check_in" }, ({ payload }) => {
        if (payload?.event_id === eventId) router.refresh();
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setMode("realtime");
          startPolling(SAFETY_POLL_MS);
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          setMode("polling");
          startPolling(POLL_MS);
        }
      });
    return () => {
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [eventId, router]);

  return (
    <span className="inline-flex items-center gap-2 text-xs text-muted">
      <span aria-hidden className={`size-2 rounded-full ${mode === "realtime" ? "bg-success" : "bg-amber"}`} />
      {mode === "realtime" ? "Live" : mode === "polling" ? "Updating every 5 s" : "Connecting…"}
    </span>
  );
}
