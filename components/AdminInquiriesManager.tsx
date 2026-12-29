"use client";

import { useMemo, useState } from "react";
import { deleteInquiry, updateInquiry } from "@/app/admin/actions";
import type { Inquiry } from "@/lib/types";

const inquiryStatuses: Inquiry["status"][] = ["new", "read", "contacted", "closed"];

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC"
      });
}

export function AdminInquiriesManager({ inquiries, notification, error }: {
  inquiries: Inquiry[];
  notification?: string;
  error?: string;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return inquiries.filter((inquiry) => {
      const matchesTerm = !term || [
        inquiry.name,
        inquiry.email,
        inquiry.company,
        inquiry.project_type,
        inquiry.brief
      ].some((value) => String(value ?? "").toLowerCase().includes(term));
      return matchesTerm && (status === "all" || inquiry.status === status);
    });
  }, [inquiries, query, status]);

  return (
    <div className="admin-inquiries-page">
      <header className="admin-inquiries-heading">
        <div><p>Inbox</p><h1>Inquiries</h1><span>Review project requests and track follow-up status.</span></div>
        <span className="admin-inquiries-total">{inquiries.length} total</span>
      </header>
      {notification && <p className="admin-inquiries-notice success" role="status">{notification}</p>}
      {error && <p className="admin-inquiries-notice error" role="alert">{error}</p>}

      <div className="admin-inquiries-toolbar" role="search">
        <label><span>Search inquiries</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, email, company or brief" /></label>
        <label><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{inquiryStatuses.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <span className="admin-inquiries-result-count">{visible.length} shown</span>
      </div>

      {inquiries.length === 0 ? (
        <section className="admin-inquiries-empty">
          <span aria-hidden="true">✉</span>
          <h2>No inquiries yet</h2>
          <p>New project requests submitted through the website will appear here.</p>
        </section>
      ) : visible.length === 0 ? (
        <p className="admin-inquiries-empty-filter">No inquiries match those filters.</p>
      ) : (
        <div className="admin-inquiry-list">
          {visible.map((inquiry) => (
            <article className="admin-inquiry-card" key={inquiry.id}>
              <div className="admin-inquiry-card-top">
                <div className="admin-inquiry-person">
                  <span className="admin-inquiry-avatar" aria-hidden="true">{inquiry.name.trim().charAt(0).toUpperCase() || "?"}</span>
                  <div><h2>{inquiry.name || "Unnamed sender"}</h2><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a></div>
                </div>
                <div className="admin-inquiry-card-actions">
                  <span className={`admin-inquiry-status ${inquiry.status}`}>{inquiry.status}</span>
                  <form action={deleteInquiry} onSubmit={(event) => {
                    const sender = inquiry.name.trim() || inquiry.email || "this sender";
                    if (!window.confirm(`Delete the inquiry from ${sender}? This action cannot be undone.`)) {
                      event.preventDefault();
                    }
                  }}>
                    <input type="hidden" name="id" value={inquiry.id} />
                    <button
                      type="submit"
                      className="admin-inquiry-delete"
                      aria-label={`Delete inquiry from ${inquiry.name || inquiry.email}`}
                    >
                      Delete
                    </button>
                  </form>
                </div>
              </div>
              <dl className="admin-inquiry-meta">
                <div><dt>Company</dt><dd>{inquiry.company || "Not provided"}</dd></div>
                <div><dt>Project type</dt><dd>{inquiry.project_type || "Not specified"}</dd></div>
                <div><dt>Received</dt><dd>{formatDate(inquiry.created_at)}</dd></div>
              </dl>
              <details className="admin-inquiry-detail">
                <summary>View project brief and update status</summary>
                <div className="admin-inquiry-detail-body">
                  <p>{inquiry.brief || "No project brief provided."}</p>
                  <form action={updateInquiry}>
                    <input type="hidden" name="id" value={inquiry.id} />
                    <label><span>Inquiry status</span><select name="status" defaultValue={inquiry.status}>{inquiryStatuses.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
                    <button type="submit">Save status</button>
                  </form>
                </div>
              </details>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
