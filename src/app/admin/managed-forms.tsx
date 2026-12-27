"use client";
import { useActionState, useTransition, useState, useSyncExternalStore, type ReactNode } from "react";
import { site } from "@/config/site";
import {
  promotionAction,
  serviceAction,
  reelAction,
  inviteAction,
} from "./managed-actions";
import type { FormState } from "./actions";

const subscribeOrigin = () => () => {};
function useSiteOrigin() {
  return useSyncExternalStore(subscribeOrigin, () => window.location.origin, () => site.url);
}

type Field = {
  name: string;
  label: string;
  type?: string;
  max?: number;
  placeholder?: string;
  required?: boolean;
};
function ShareReviewLink({ url }: { url: string }) {
  const [feedback, setFeedback] = useState("");
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("Link copied.");
    } catch {
      setFeedback("Select the link above and copy it.");
    }
  }
  return (
    <div className="rounded-lg border border-rule bg-parchment p-5">
      <label className="block">
        <span className="label">Private customer link</span>
        <input readOnly value={url} onFocus={e => e.target.select()} className="field" />
      </label>
      <button type="button" onClick={copyLink} className="btn btn-outline mt-3">Copy link</button>
      <span role="status" className="ml-3 text-sm">{feedback}</span>
    </div>
  );
}
function Form({
  title,
  description,
  action: save,
  fields,
  children,
  button,
}: {
  title: string;
  description: string;
  action: (s: FormState, f: FormData) => Promise<FormState>;
  fields: Field[];
  children?: ReactNode;
  button: string;
}) {
  const [state, action, pending] = useActionState(save, {});
  const origin = useSiteOrigin();
  return (
    <form action={action} className="card-retro space-y-5 p-7 sm:p-8">
      <h2 className="display text-3xl">{title}</h2>
      <p className="text-sm text-muted">{description}</p>
      {fields.map((f) => (
        <label className="block" key={f.name}>
          <span className="label">{f.label}</span>
          {f.type === "textarea" ? (
            <textarea
              name={f.name}
              required={f.required !== false}
              rows={4}
              maxLength={f.max}
              className="field"
              placeholder={f.placeholder}
            />
          ) : (
            <input
              name={f.name}
              type={f.type || "text"}
              required={f.required !== false}
              maxLength={f.max}
              className="field"
              placeholder={f.placeholder}
              accept={
                f.type === "file"
                  ? "image/jpeg,image/png,image/webp,image/avif"
                  : undefined
              }
            />
          )}
        </label>
      ))}
      {children}
      {state.message && (
        <p role="status" className={state.ok ? "text-wine" : "text-red-700"}>
          {state.message}
        </p>
      )}
      {state.reviewPath && <ShareReviewLink key={state.reviewPath} url={new URL(state.reviewPath, origin).href} />}
      {state.code && (
        <div className="rounded-lg border border-rule bg-parchment p-5">
          <p className="label">Customer code — copy before leaving</p>
          <code className="mt-3 block break-all text-lg select-all">
            {state.code}
          </code>
          <p className="label mt-5">Review page</p>
          <a
            className="mt-2 block break-all underline"
            href="/write-review"
          >
            {new URL("/write-review", origin).href}
          </a>
          <p className="mt-3 text-sm">
            Send the link and code to this customer. You can revoke the
            invitation below.
          </p>
        </div>
      )}
      <button
        disabled={pending}
        className="btn btn-wine w-full disabled:opacity-50"
      >
        {pending ? "Saving…" : button}
      </button>
    </form>
  );
}
const upload: Field = {
  name: "file",
  label: "Picture · JPG, PNG, WEBP or AVIF · max 4 MB",
  type: "file",
};
export function PromotionForm() {
  return (
    <Form
      title="Seasonal spotlight"
      description="Add a Ramadan gathering, Onam sadya or other seasonal celebration. The newest active promotion appears first and in a small, dismissible offer popup. Your four main slides stay available. Dates use India time."
      action={promotionAction}
      button="Publish seasonal spotlight"
      fields={[
        {
          name: "season",
          label: "Season / occasion",
          max: 40,
          placeholder: "Onam · A feast to remember",
        },
        { name: "heading", label: "Main heading", max: 100 },
        { name: "details", label: "Details", type: "textarea", max: 600 },
        upload,
        {
          name: "startsOn",
          label: "Start date (optional)",
          type: "date",
          required: false,
        },
        {
          name: "endsOn",
          label: "End date (optional)",
          type: "date",
          required: false,
        },
      ]}
    />
  );
}
export function ServiceForm() {
  return (
    <Form
      title="New service"
      description="Create a service page with its own photo, description and enquiry button. Photos are compressed automatically."
      action={serviceAction}
      button="Publish service"
      fields={[
        { name: "name", label: "Service name", max: 80 },
        {
          name: "slug",
          label: "URL name (unique)",
          max: 90,
          placeholder: "floral-decoration",
        },
        { name: "excerpt", label: "Short summary", max: 260 },
        {
          name: "description",
          label: "Full description",
          type: "textarea",
          max: 3000,
        },
        {
          name: "features",
          label: "What's included · one item per line (optional)",
          type: "textarea",
          required: false,
          max: 1800,
        },
        upload,
      ]}
    />
  );
}
export function ReelForm() {
  return <Form title="Add showcase video" description="Paste a YouTube video or Shorts link. No title, description or cover upload is needed. Portrait Shorts fit these cards best." action={reelAction} button="Add video" fields={[{ name: "url", label: "YouTube video URL", type: "url", placeholder: "https://www.youtube.com/shorts/…", max: 2048 }]} />;
}
export function InvitationForm() {
  return (
    <Form
      title="Invite a customer to review"
      description="Send a private link to the customer. They can write their review and reopen the link to edit it for 30 days. You approve each change before it appears on the site."
      action={inviteAction}
      button="Create invitation"
      fields={[
        { name: "name", label: "Customer name", max: 100 },
        {
          name: "event",
          label: "Event / location (optional)",
          max: 160,
          required: false,
        },
      ]}
    >
      <label className="block">
        <span className="label">Invitation type</span>
        <select name="format" defaultValue="link" className="field">
          <option value="link">Personal review link</option>
          <option value="code">One-time code</option>
        </select>
      </label>
    </Form>
  );
}
export function AdminActionButton({
  action,
  children,
}: {
  action: () => Promise<void>;
  children: ReactNode;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError("");
            try {
              await action();
            } catch {
              setError("Could not save this change. Please try again.");
            }
          })
        }
        className="btn btn-outline mt-3 px-4! py-2! disabled:opacity-50"
      >
        {pending ? "Saving…" : children}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
