"use client";

import { useState, type ReactNode, type SubmitEvent } from "react";
import { ADMIN_TABS, ADMIN_TEXT, BUDGET_LABEL, DESTINATION_LABEL, type AdminTab } from "@/content/admin";
import { SERVICE_LABEL } from "@/content/b2b";
import { TRAVELLERS } from "@/content/review-form";
import { type AdminRows, type EraseResult, type Loaded, deleteReview, eraseContact, loadRows } from "@/lib/admin-api";
import { formatUnixTime } from "@/lib/admin-data";
import { formText } from "@/lib/form-data";
import { API_URL } from "@/lib/forms-api";

type View = { kind: "loading" } | Loaded<AdminRows>;

const T = ADMIN_TEXT;
const C = ADMIN_TEXT.columns;

const label = (labels: Record<string, string>, key: string) => labels[key] ?? key;
const serviceLabel = (key: string) => label(SERVICE_LABEL, key);
const TRAVELLER_LABEL: Record<string, string> = Object.fromEntries(TRAVELLERS.map((t) => [t.value, t.label]));

/**
 * Trang quản trị: nhập khóa admin, xem lead, yêu cầu audit, người đăng ký nhận tin, xóa dữ liệu theo yêu cầu.
 * Khóa chỉ ở state của component (mất khi tải lại trang), không lưu localStorage/sessionStorage. Dữ liệu tải khi
 * bấm (vào, đổi tab, tải lại), không tự tải trong effect.
 */
export function AdminConsole() {
  const [key, setKey] = useState<string | null>(null);
  const [tab, setTab] = useState<AdminTab>("leads");
  const [view, setView] = useState<View>({ kind: "loading" });
  const [loginError, setLoginError] = useState(false);

  const load = async (nextTab: AdminTab, withKey: string) => {
    setTab(nextTab);
    setView({ kind: "loading" });
    const result = await loadRows(nextTab, withKey);
    if (result.kind === "unauthorized") {
      setKey(null);
      setLoginError(true);
      return;
    }
    setView(result);
  };

  const onLogin = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const entered = formText(new FormData(e.currentTarget), "key");
    if (!entered) return;
    setKey(entered);
    setLoginError(false);
    void load(tab, entered);
  };

  if (!API_URL) return <p className="p-6 text-ink">{T.noApi}</p>;

  if (key === null) {
    return (
      <form onSubmit={onLogin} className="mx-auto mt-16 max-w-sm space-y-3 rounded-card bg-white p-6 shadow-sm">
        <h1 className="text-h3 text-navy">{T.title}</h1>
        <label htmlFor="admin-key" className="block text-sm font-semibold text-ink">
          {T.keyLabel}
        </label>
        <input
          id="admin-key"
          name="key"
          type="password"
          autoComplete="off"
          required
          aria-invalid={loginError}
          aria-describedby="admin-key-hint"
          className="w-full rounded-btn border border-navy/20 px-3 py-2"
        />
        <p id="admin-key-hint" className="text-sm text-ink/70">
          {T.keyHint}
        </p>
        {loginError && (
          <p role="alert" className="text-sm font-semibold text-orange">
            {T.unauthorized}
          </p>
        )}
        <button type="submit" className="rounded-btn bg-navy px-4 py-2 font-semibold text-white">
          {T.enter}
        </button>
      </form>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h3 text-navy">{T.title}</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void load(tab, key)}
            className="rounded-btn border border-navy/20 bg-white px-3 py-1.5 text-sm"
          >
            {T.reload}
          </button>
          <button
            type="button"
            onClick={() => {
              setKey(null);
            }}
            className="rounded-btn border border-navy/20 bg-white px-3 py-1.5 text-sm"
          >
            {T.logout}
          </button>
        </div>
      </header>

      <nav aria-label={T.title} className="flex flex-wrap gap-2">
        {ADMIN_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => void load(t.id, key)}
            className={`rounded-btn px-3 py-1.5 text-sm font-semibold ${
              tab === t.id ? "bg-navy text-white" : "bg-white text-navy"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <section className="overflow-x-auto rounded-card bg-white p-4 shadow-sm">
        <Rows view={view} adminKey={key} onChanged={() => void load(tab, key)} />
        <p className="mt-3 text-xs text-ink/60">{T.retention}</p>
      </section>

      <EraseForm adminKey={key} onErased={() => void load(tab, key)} />
    </main>
  );
}

function Rows({ view, adminKey, onChanged }: { view: View; adminKey: string; onChanged: () => void }) {
  if (view.kind === "loading") return <p role="status">{T.loading}</p>;
  if (view.kind !== "ok") return <p role="alert">{T.failed}</p>;
  const { data } = view;
  if (data.rows.length === 0) return <p>{T.empty}</p>;
  switch (data.tab) {
    case "leads":
      return (
        <Table
          head={[C.id, C.time, C.name, C.contact, C.destination]}
          rows={data.rows.map((r) => [
            String(r.id),
            formatUnixTime(r.createdAt),
            r.name,
            r.contact,
            label(DESTINATION_LABEL, r.destination),
          ])}
        />
      );
    case "audit-requests":
      return (
        <Table
          head={[C.id, C.time, C.name, C.phone, C.business, C.services, C.budget]}
          rows={data.rows.map((r) => [
            String(r.id),
            formatUnixTime(r.createdAt),
            r.name,
            r.phone,
            r.business,
            r.services.map(serviceLabel).join(", "),
            label(BUDGET_LABEL, r.budget),
          ])}
        />
      );
    case "subscribers":
      return (
        <Table
          head={[C.id, C.lastSubscribed, C.contact]}
          rows={data.rows.map((r) => [String(r.id), formatUnixTime(r.createdAt), r.contact])}
        />
      );
    case "reviews":
      // Nội dung khách gõ: hiện dạng chữ thuần (React escape), xuống dòng giữ bằng whitespace-pre-line của bảng.
      return (
        <>
          <p className="mb-3 text-sm text-ink/70">{T.reviewsHint}</p>
          <Table
            head={[C.id, C.time, C.place, C.stars, C.displayName, C.traveller, C.review]}
            rows={data.rows.map((r) => [
              String(r.id),
              formatUnixTime(r.createdAt),
              r.place,
              String(r.stars),
              r.name,
              label(TRAVELLER_LABEL, r.traveller),
              r.body,
            ])}
            action={{
              head: C.actions,
              cell: (i) => <DeleteReviewButton id={data.rows[i].id} adminKey={adminKey} onDeleted={onChanged} />,
            }}
          />
        </>
      );
  }
}

/** Cột cuối có nút bấm (ví dụ xóa), dựng theo chỉ số dòng. */
interface RowAction {
  head: string;
  cell: (rowIndex: number) => ReactNode;
}

function DeleteReviewButton({ id, adminKey, onDeleted }: { id: number; adminKey: string; onDeleted: () => void }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const onClick = async () => {
    if (!window.confirm(T.deleteReview.confirm(id))) return;
    setBusy(true);
    setFailed(false);
    const result = await deleteReview(id, adminKey);
    setBusy(false);
    if (result.kind === "ok") onDeleted();
    else setFailed(true);
  };

  return (
    <>
      <button
        type="button"
        disabled={busy}
        aria-label={T.deleteReview.label(id)}
        onClick={() => void onClick()}
        className="rounded-btn border border-orange px-2 py-1 text-xs font-semibold text-orange disabled:opacity-60"
      >
        {T.deleteReview.button}
      </button>
      {failed && (
        <p role="alert" className="mt-1 text-xs text-orange">
          {T.deleteReview.failed}
        </p>
      )}
    </>
  );
}

function Table({ head, rows, action }: { head: string[]; rows: string[][]; action?: RowAction }) {
  return (
    <table className="w-full min-w-[40rem] text-left text-sm">
      <thead>
        <tr className="border-b border-navy/10 text-navy">
          {head.map((h) => (
            <th key={h} scope="col" className="px-2 py-2 font-semibold">
              {h}
            </th>
          ))}
          {action && (
            <th scope="col" className="px-2 py-2 font-semibold">
              {action.head}
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {rows.map((cells, rowIndex) => (
          <tr key={cells[0]} className="border-b border-navy/5 align-top">
            {cells.map((cell, i) => (
              <td key={head[i]} className="whitespace-pre-line px-2 py-2">
                {cell}
              </td>
            ))}
            {action && <td className="px-2 py-2">{action.cell(rowIndex)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function EraseForm({ adminKey, onErased }: { adminKey: string; onErased: () => void }) {
  const [result, setResult] = useState<EraseResult | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const contact = formText(new FormData(form), "contact");
    if (!contact || !window.confirm(T.erase.confirm(contact))) return;
    setBusy(true);
    const outcome = await eraseContact(contact, adminKey);
    setBusy(false);
    setResult(outcome);
    if (outcome.kind === "ok") {
      form.reset();
      onErased();
    }
  };

  return (
    <form
      onSubmit={(e) => void onSubmit(e)}
      aria-labelledby="erase-heading"
      className="space-y-3 rounded-card bg-white p-4 shadow-sm"
    >
      <h2 id="erase-heading" className="font-semibold text-navy">
        {T.erase.heading}
      </h2>
      <p className="text-sm text-ink/70">{T.erase.hint}</p>
      <label htmlFor="erase-contact" className="block text-sm font-semibold">
        {T.erase.label}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="erase-contact"
          name="contact"
          required
          autoComplete="off"
          className="min-w-[16rem] flex-1 rounded-btn border border-navy/20 px-3 py-2"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-btn bg-orange px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {T.erase.submit}
        </button>
      </div>
      <EraseMessage result={result} />
    </form>
  );
}

function EraseMessage({ result }: { result: EraseResult | null }) {
  if (result === null) return null;
  switch (result.kind) {
    case "ok": {
      const { leads, auditRequests, subscribers } = result.data;
      return <p role="status">{T.erase.done(leads + auditRequests + subscribers)}</p>;
    }
    case "invalid":
      return <p role="alert">{result.message}</p>;
    case "unauthorized":
      return <p role="alert">{T.unauthorized}</p>;
    case "failed":
      return <p role="alert">{T.failed}</p>;
  }
}
