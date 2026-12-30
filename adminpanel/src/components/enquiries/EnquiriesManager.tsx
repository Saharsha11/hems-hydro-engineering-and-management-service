"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  MailIcon,
} from "@/components/Icons";
import {
  deleteEnquiry,
  fetchEnquiries,
  updateEnquiry,
  type AdminEnquiry,
} from "@/lib/api";

type EnquiryTab = "inbox" | "unread" | "read";

function formatTimestamp(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function EnquiriesManager() {
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<EnquiryTab>("inbox");

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchEnquiries()
      .then((list) => {
        if (!active) return;
        setEnquiries(list);
        if (list[0]) setSelectedId(list[0].id);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load enquiries."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    let unread = 0;
    let read = 0;
    for (const e of enquiries) {
      if (e.is_read) read += 1;
      else unread += 1;
    }
    return { inbox: enquiries.length, unread, read };
  }, [enquiries]);

  const visibleEnquiries = useMemo(() => {
    if (activeTab === "unread") return enquiries.filter((e) => !e.is_read);
    if (activeTab === "read") return enquiries.filter((e) => e.is_read);
    return enquiries;
  }, [enquiries, activeTab]);

  const selectedEnquiry =
    visibleEnquiries.find((e) => e.id === selectedId) ??
    visibleEnquiries[0] ??
    null;

  function handleSelect(item: AdminEnquiry) {
    setSelectedId(item.id);
    setConfirmDelete(false);
    setReplyText("");
    setError(null);
    setSuccess(null);
  }

  async function handleToggleRead(item: AdminEnquiry) {
    setToggling(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateEnquiry(item.id, { is_read: !item.is_read });
      setEnquiries((prev) =>
        prev.map((e) => (e.id === updated.id ? updated : e))
      );
      setSuccess(updated.is_read ? "Marked as read." : "Marked as unread.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update enquiry."
      );
    } finally {
      setToggling(false);
    }
  }

  async function handleDelete() {
    if (!selectedEnquiry) return;
    setDeleting(true);
    setError(null);
    setSuccess(null);
    try {
      await deleteEnquiry(selectedEnquiry.id);
      const remaining = enquiries.filter((e) => e.id !== selectedEnquiry.id);
      setEnquiries(remaining);
      setSelectedId(remaining[0]?.id ?? null);
      setConfirmDelete(false);
      setSuccess("Enquiry deleted permanently.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete enquiry."
      );
    } finally {
      setDeleting(false);
    }
  }

  async function handleReplySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedEnquiry) return;
    const trimmed = replyText.trim();
    if (!trimmed) {
      setError("Write a reply message before sending.");
      setSuccess(null);
      return;
    }

    setError(null);
    const mailtoSubject = encodeURIComponent(`Re: ${selectedEnquiry.subject}`);
    const mailtoBody = encodeURIComponent(trimmed);
    const mailtoHref = `mailto:${selectedEnquiry.email}?subject=${mailtoSubject}&body=${mailtoBody}`;

    if (!selectedEnquiry.is_read) {
      try {
        const updated = await updateEnquiry(selectedEnquiry.id, {
          is_read: true,
        });
        setEnquiries((prev) =>
          prev.map((e) => (e.id === updated.id ? updated : e))
        );
      } catch {
        // Still allow opening email client even if mark-read fails
      }
    }

    window.location.href = mailtoHref;
    setSuccess(
      `Opened email draft to ${selectedEnquiry.email} and marked enquiry as read.`
    );
    setReplyText("");
  }

  const tabs: { key: EnquiryTab; label: string }[] = [
    { key: "inbox", label: `All (${counts.inbox})` },
    { key: "unread", label: `Unread (${counts.unread})` },
    { key: "read", label: `Read (${counts.read})` },
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <section className="flex flex-col gap-1.5 pb-6 border-b border-outline-variant">
        <span className="font-label text-label-sm text-primary uppercase tracking-wider">
          Enquiries
        </span>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
          Enquiry Inbox
        </h1>
        <p className="font-body text-body-md text-muted-text">
          Review incoming RFP and consultation messages from the Contact page
          and send direct replies.
        </p>
      </section>

      {/* Inbox Tabs */}
      <div
        className="border-b border-outline-variant flex items-center gap-6"
        role="tablist"
        aria-label="Enquiry filter"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveTab(tab.key);
                setConfirmDelete(false);
                setError(null);
                setSuccess(null);
              }}
              className={`pb-3 border-b-2 font-label text-label-md transition-colors cursor-pointer ${
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-text hover:text-navy"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Loading / Empty / Split View */}
      {loading ? (
        <div className="border border-outline-variant rounded-sm px-4 py-12 text-center">
          <p className="font-body text-body-sm text-muted-text">
            Loading enquiries...
          </p>
        </div>
      ) : visibleEnquiries.length === 0 ? (
        <div className="border border-outline-variant rounded-sm bg-soft-background p-12 text-center flex flex-col items-center gap-3">
          <MailIcon className="w-7 h-7 text-muted-text" />
          <h2 className="font-title text-title-md text-navy">
            {activeTab === "unread"
              ? "No unread enquiries"
              : activeTab === "read"
                ? "No read enquiries"
                : "No enquiries yet"}
          </h2>
          <p className="font-body text-body-sm text-muted-text max-w-md">
            Messages submitted through the public Contact page will appear here.
          </p>
        </div>
      ) : (
        <section className="border border-outline-variant rounded-sm grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
          {/* Left: Message List */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-outline-variant divide-y divide-outline-variant max-h-[680px] overflow-y-auto">
            {visibleEnquiries.map((item) => {
              const isSelected = selectedEnquiry?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`w-full text-left p-5 transition-colors flex flex-col gap-1.5 cursor-pointer ${
                    isSelected
                      ? "bg-primary-tint/40"
                      : "bg-background hover:bg-soft-background"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-navy">
                      {item.name}
                    </span>
                    {!item.is_read ? (
                      <span className="px-2 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm shrink-0">
                        Needs Reply
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-sm bg-soft-background border border-outline-variant text-muted-text font-label text-label-sm shrink-0">
                        Read
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-label text-label-sm ${
                      !item.is_read ? "text-primary" : "text-navy"
                    }`}
                  >
                    {item.subject}
                  </span>
                  <p className="font-body text-body-sm text-muted-text truncate">
                    {item.message}
                  </p>
                  <span className="font-body text-body-sm text-muted-text tabular-nums">
                    {formatTimestamp(item.created_at)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Message View & Reply */}
          {selectedEnquiry && (
            <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-5">
                <div className="pb-4 border-b border-outline-variant flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <h2 className="font-headline text-headline-sm text-navy">
                      {selectedEnquiry.subject}
                    </h2>
                    <p className="font-body text-body-sm text-muted-text">
                      From: {selectedEnquiry.name} ({selectedEnquiry.email}
                      {selectedEnquiry.phone
                        ? ` · ${selectedEnquiry.phone}`
                        : ""}
                      )
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleRead(selectedEnquiry)}
                      disabled={toggling}
                      className="font-label text-label-sm text-primary hover:text-primary-hover disabled:opacity-60 cursor-pointer"
                    >
                      {selectedEnquiry.is_read ? "Mark unread" : "Mark read"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="font-label text-label-sm text-error hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {confirmDelete && (
                  <div
                    role="alertdialog"
                    className="border border-error bg-error-container text-on-error-container rounded-sm p-4 flex items-center justify-between gap-4"
                  >
                    <span className="font-body text-body-sm">
                      Delete this enquiry permanently?
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-1 rounded-sm border border-outline bg-background text-navy font-label text-label-sm cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleDelete}
                        disabled={deleting}
                        className="px-3 py-1 rounded-sm bg-error text-on-primary font-label text-label-sm disabled:opacity-60 cursor-pointer"
                      >
                        {deleting ? "Deleting..." : "Confirm Delete"}
                      </button>
                    </div>
                  </div>
                )}

                <div className="font-body text-body-md text-body-text whitespace-pre-line">
                  {selectedEnquiry.message}
                </div>
              </div>

              {/* Reply Form */}
              <form
                onSubmit={handleReplySubmit}
                className="pt-5 border-t border-outline-variant flex flex-col gap-3"
                noValidate
              >
                {error && (
                  <div
                    role="alert"
                    className="bg-error-container text-on-error-container rounded-sm px-4 py-2.5 flex items-center gap-2"
                  >
                    <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
                    <span className="font-body text-body-sm">{error}</span>
                  </div>
                )}
                {success && (
                  <div
                    role="status"
                    className="bg-success-container text-on-success-container rounded-sm px-4 py-2.5 flex items-center gap-2"
                  >
                    <CheckCircleIcon className="w-[18px] h-[18px] shrink-0" />
                    <span className="font-body text-body-sm">{success}</span>
                  </div>
                )}

                <label
                  htmlFor="reply-text"
                  className="font-label text-label-sm text-navy"
                >
                  Reply to {selectedEnquiry.name}
                </label>
                <textarea
                  id="reply-text"
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your response..."
                  className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <div className="flex items-center justify-between gap-4">
                  <span className="font-body text-body-sm text-muted-text">
                    Opens in your default email client and marks as read.
                  </span>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover transition-colors cursor-pointer shrink-0"
                  >
                    Send Reply
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
