import {
  CalendarClock,
  Check,
  History,
  Mail,
  MailOpen,
  Phone,
  PhoneCall,
  Plus,
  Reply,
  UserMinus,
  UserPlus,
} from "lucide-react";
import type { ComponentType } from "react";
import type { TimelineEntry } from "../../types";
import { cn } from "../../utils/cn";

interface LeadTimelineProps {
  entries: TimelineEntry[];
  loading: boolean;
}

// Icon and colour of the dot for each kind of entry (same as the old app).
const GREY = "border-border bg-muted text-muted-foreground";
const AMBER = "border-warning/50 bg-warning text-warning-foreground";
const GREEN = "border-success/50 bg-success text-success-foreground";
const BLUE = "border-primary/50 bg-primary text-primary-foreground";

const STYLES: Record<
  string,
  { icon: ComponentType<{ className?: string }>; dot: string }
> = {
  created: { icon: Plus, dot: GREY },
  assigned: { icon: UserPlus, dot: AMBER },
  unassigned: { icon: UserMinus, dot: GREY },
  follow_up_set: { icon: CalendarClock, dot: AMBER },
  follow_up_done: { icon: Check, dot: GREEN },
  call_started: { icon: Phone, dot: BLUE },
  email_sent: { icon: Mail, dot: BLUE },
  email_reply: { icon: MailOpen, dot: GREEN },
  lemlist_reply: { icon: MailOpen, dot: GREEN },
  lemlist_sent: { icon: Reply, dot: BLUE },
  outcome: { icon: PhoneCall, dot: GREEN },
};

// "Today", "Yesterday" or "12 Dec 2026"
const dayLabel = (date: Date): string => {
  const startOfToday = new Date(new Date().toDateString()).getTime();
  const startOfDay = new Date(date.toDateString()).getTime();
  const daysAgo = Math.round((startOfToday - startOfDay) / 86_400_000);
  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const timeLabel = (iso: string): string =>
  new Date(iso).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });

const isReply = (type: string) =>
  type === "email_reply" || type === "lemlist_reply";

// Everything recorded about a lead, newest first, grouped by day.
const LeadTimeline = ({ entries, loading }: LeadTimelineProps) => {
  return (
    <div className="border-t border-border pt-4">
      <h4 className="mb-4 text-sm font-semibold">
        Timeline
        {entries.length > 0 && (
          <span className="ml-1.5 font-normal text-muted-foreground">
            · {entries.length}
          </span>
        )}
      </h4>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>
      ) : (
        <div className="relative">
          {/* the vertical line behind the dots */}
          <div
            aria-hidden
            className="absolute bottom-2 left-[11px] top-2 w-px bg-border"
          />
          <ol>
            {entries.map((entry, index) => {
              const date = new Date(entry.at);
              const previous = entries[index - 1];
              const isNewDay =
                !previous ||
                new Date(previous.at).toDateString() !== date.toDateString();
              const style = STYLES[entry.type] ?? { icon: History, dot: GREY };
              const Icon = style.icon;

              return (
                <li key={entry.id}>
                  {isNewDay && (
                    <p className="relative pb-2 pl-9 pt-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {dayLabel(date)}
                    </p>
                  )}
                  <div className="relative pb-4 pl-9">
                    <span
                      className={cn(
                        "absolute left-0 top-0 z-10 flex h-6 w-6 items-center justify-center rounded-full border",
                        style.dot,
                      )}
                    >
                      <Icon className="h-3 w-3" />
                    </span>
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-sm font-medium leading-6">
                        {entry.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {timeLabel(entry.at)}
                      </span>
                    </div>
                    {entry.actor && (
                      <p className="text-xs text-muted-foreground">
                        {isReply(entry.type) ? "from" : "by"} {entry.actor}
                      </p>
                    )}
                    {entry.detail && (
                      <p
                        className={cn(
                          "mt-1.5 max-h-60 overflow-y-auto whitespace-pre-wrap border-l-2 pl-3 text-sm",
                          isReply(entry.type)
                            ? "border-success text-foreground"
                            : "border-border text-muted-foreground",
                        )}
                      >
                        {entry.detail}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
};

export default LeadTimeline;
