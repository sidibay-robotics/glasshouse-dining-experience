import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { site } from "@/lib/site";
import { submitEnquiry, submitReservation } from "@/lib/submissions.functions";
import { enquirySchema, reservationSchema } from "@/lib/submissions.schema";
import { cn } from "@/lib/utils";

export function Field({ label, error, children, className }: { label: string; error?: string | undefined; children: ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
        {label}
        <div className="mt-1.5 tracking-normal text-foreground normal-case">{children}</div>
      </Label>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function firstErrors(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring";

function todayIso() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function ReservationForm() {
  const send = useServerFn(submitReservation);
  const [form, setForm] = useState({ date: "", time: "", guests: 2, seating: site.seating[0] as string, requests: "", name: "", email: "", phone: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reviewing, setReviewing] = useState(false);
  const mutation = useMutation({ mutationFn: (data: typeof form) => send({ data }) });
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

  const review = (e: FormEvent) => {
    e.preventDefault();
    const parsed = reservationSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(firstErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    setReviewing(true);
  };

  const result = mutation.data;
  if (result?.ok) {
    return (
      <div className="glass rounded-3xl p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-primary" />
        <h3 className="mt-4 text-3xl">Request received</h3>
        <p className="mt-2 text-muted-foreground">
          Your booking request <strong className="text-foreground">{result.reference}</strong> for {form.guests} on {form.date} at {form.time} has been saved.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          This is a request, not a confirmed table. The restaurant will contact you to confirm availability.
        </p>
      </div>
    );
  }

  if (reviewing) {
    const rows: [string, string][] = [
      ["Date", form.date],
      ["Preferred time", form.time],
      ["Guests", String(form.guests)],
      ["Seating", form.seating],
      ["Special requests", form.requests || "None"],
      ["Name", form.name],
      ["Email", form.email],
      ["Phone", form.phone],
    ];
    return (
      <div className="glass rounded-3xl p-6 sm:p-8">
        <h3 className="text-3xl">Check your request</h3>
        <dl className="mt-5 divide-y text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[9rem_minmax(0,1fr)] gap-3 py-2.5">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="break-words">{v}</dd>
            </div>
          ))}
        </dl>
        {result && !result.ok && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {result.error}
          </p>
        )}
        {mutation.isError && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            We couldn't send your request. Please try again.
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="outline" className="rounded-full" onClick={() => setReviewing(false)} disabled={mutation.isPending}>
            Change details
          </Button>
          <Button className="rounded-full" onClick={() => mutation.mutate(form)} disabled={mutation.isPending}>
            {mutation.isPending ? "Sending…" : "Send booking request"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={review} noValidate className="glass grid gap-5 rounded-3xl p-6 sm:grid-cols-2 sm:p-8">
      <Field label="Date" error={errors["date"]}>
        <Input type="date" min={todayIso()} value={form.date} onChange={(e) => set("date", e.target.value)} />
      </Field>
      <Field label="Guests" error={errors["guests"]}>
        <select className={selectClass} value={form.guests} onChange={(e) => set("guests", Number(e.target.value))}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "guest" : "guests"}
            </option>
          ))}
        </select>
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="text-xs tracking-[0.18em] text-muted-foreground uppercase">Preferred time</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {site.requestTimes.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={form.time === t}
              onClick={() => set("time", t)}
              className={cn(
                "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm tabular-nums transition-colors",
                form.time === t ? "border-primary bg-primary text-primary-foreground" : "bg-card/60 hover:bg-accent",
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          These are the times you can ask for, not live availability. The restaurant confirms each request.
        </p>
        {errors["time"] && (
          <p role="alert" className="mt-1 text-sm text-destructive">
            {errors["time"]}
          </p>
        )}
      </fieldset>
      <Field label="Seating preference" className="sm:col-span-2">
        <select className={selectClass} value={form.seating} onChange={(e) => set("seating", e.target.value)}>
          {site.seating.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Field>
      <Field label="Name" error={errors["name"]}>
        <Input autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} />
      </Field>
      <Field label="Phone" error={errors["phone"]}>
        <Input type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
      </Field>
      <Field label="Email" error={errors["email"]} className="sm:col-span-2">
        <Input type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
      </Field>
      <Field label="Special requests" className="sm:col-span-2">
        <Textarea maxLength={500} value={form.requests} onChange={(e) => set("requests", e.target.value)} placeholder="Allergies, celebrations, accessibility needs" />
      </Field>
      <Button type="submit" size="lg" className="rounded-full sm:col-span-2 sm:justify-self-start">
        Review request
      </Button>
    </form>
  );
}

export function EnquiryForm() {
  const send = useServerFn(submitEnquiry);
  const [form, setForm] = useState({ kind: "private-event" as "catering" | "private-event" | "general", name: "", email: "", phone: "", eventDate: "", guests: 0, message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({ mutationFn: (data: typeof form) => send({ data }) });
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

  if (mutation.data?.ok) {
    return (
      <div className="glass rounded-3xl p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-primary" />
        <h3 className="mt-4 text-3xl">Enquiry received</h3>
        <p className="mt-2 text-muted-foreground">Your message has been saved for the events team, who will reply by email.</p>
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = enquirySchema.safeParse(form);
    if (!parsed.success) {
      setErrors(firstErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    mutation.mutate(form);
  };

  return (
    <form onSubmit={submit} noValidate className="glass grid gap-5 rounded-3xl p-6 sm:grid-cols-2 sm:p-8">
      <Field label="Enquiry about" className="sm:col-span-2">
        <select className={selectClass} value={form.kind} onChange={(e) => set("kind", e.target.value as typeof form.kind)}>
          <option value="private-event">Private dining or event</option>
          <option value="catering">Catering</option>
          <option value="general">Something else</option>
        </select>
      </Field>
      <Field label="Name" error={errors["name"]}>
        <Input autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} />
      </Field>
      <Field label="Email" error={errors["email"]}>
        <Input type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
      </Field>
      <Field label="Event date (optional)">
        <Input type="date" min={todayIso()} value={form.eventDate} onChange={(e) => set("eventDate", e.target.value)} />
      </Field>
      <Field label="Guests (optional)">
        <Input type="number" min={0} max={2000} value={form.guests || ""} onChange={(e) => set("guests", Number(e.target.value) || 0)} />
      </Field>
      <Field label="Message" error={errors["message"]} className="sm:col-span-2">
        <Textarea maxLength={1500} rows={4} value={form.message} onChange={(e) => set("message", e.target.value)} />
      </Field>
      {(mutation.isError || (mutation.data && !mutation.data.ok)) && (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          We couldn't send your enquiry. Please try again.
        </p>
      )}
      <Button type="submit" size="lg" className="rounded-full sm:col-span-2 sm:justify-self-start" disabled={mutation.isPending}>
        {mutation.isPending ? "Sending…" : "Send enquiry"}
      </Button>
    </form>
  );
}
