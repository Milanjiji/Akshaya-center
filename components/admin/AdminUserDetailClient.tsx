"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  FileText,
  KeyRound,
  MessageCircle,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { getSignedDocumentUrlAction } from "@/app/actions/applications";
import {
  changeUserRoleAction,
  deleteUserAction,
  resetUserPasswordAction,
  updateUserProfileAction,
} from "@/app/actions/users";
import { formatFileSize, formatIndiaDate, formatINR } from "@/lib/format";
import type {
  AdminApplication,
  AdminUserDocument,
  AdminUserSummary,
} from "@/types/models";
import { AdminShell } from "@/components/ui/AdminShell";
import { ApplicationStatusBadge, StatusBadge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { DocumentLightbox } from "@/components/ui/DocumentLightbox";
import { Alert, Modal, Toast } from "@/components/ui/Feedback";
import { Input, PasswordInput, PhoneInput } from "@/components/ui/Input";
import { Heading, Text } from "@/components/ui/Typography";

export function AdminUserDetailClient({
  user,
  applications,
  documents,
  currentAdminId,
}: {
  user: AdminUserSummary;
  applications: AdminApplication[];
  documents: AdminUserDocument[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const isSelf = user.id === currentAdminId;
  const [isPending, startTransition] = useTransition();

  // Profile edit
  const [fullName, setFullName] = useState(user.full_name);
  const [username, setUsername] = useState(user.username);
  const [phone, setPhone] = useState(user.phone.replace(/^\+91/, ""));

  // Password reset
  const [newPassword, setNewPassword] = useState("");

  // Role modal
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [roleAdminPassword, setRoleAdminPassword] = useState("");
  const [roleError, setRoleError] = useState<string | null>(null);

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmUsername, setDeleteConfirmUsername] = useState("");
  const [deleteAdminPassword, setDeleteAdminPassword] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Feedback
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Document Lightbox
  const [previewDoc, setPreviewDoc] = useState<{
    doc: AdminUserDocument;
    signedUrl: string;
  } | null>(null);
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3000);
  };

  const phoneDigits = user.phone.replace(/\D/g, "");
  const whatsappHref = phoneDigits
    ? `https://wa.me/${phoneDigits.startsWith("91") ? phoneDigits : `91${phoneDigits}`}`
    : "#";

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    startTransition(async () => {
      const res = await updateUserProfileAction({
        userId: user.id,
        fullName,
        username,
        phone,
      });
      if (!res.ok) {
        setErrorMsg(res.error ?? "Failed to update profile.");
        return;
      }
      showToast("User profile updated");
      router.refresh();
    });
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    startTransition(async () => {
      const res = await resetUserPasswordAction({
        userId: user.id,
        newPassword,
      });
      if (!res.ok) {
        setErrorMsg(res.error ?? "Failed to update password.");
        return;
      }
      setNewPassword("");
      showToast("User password updated");
    });
  };

  const handleConfirmRoleChange = (e: React.FormEvent) => {
    e.preventDefault();
    setRoleError(null);
    const nextRole = user.role === "admin" ? "customer" : "admin";
    startTransition(async () => {
      const res = await changeUserRoleAction({
        userId: user.id,
        newRole: nextRole,
        adminPassword: roleAdminPassword,
      });
      if (!res.ok) {
        setRoleError(res.error ?? "Could not change role.");
        return;
      }
      setRoleAdminPassword("");
      setRoleModalOpen(false);
      showToast(
        nextRole === "admin"
          ? "User promoted to Admin"
          : "Admin access removed"
      );
      router.refresh();
    });
  };

  const handleConfirmDelete = (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError(null);
    if (deleteConfirmUsername.trim().toLowerCase() !== user.username.toLowerCase()) {
      setDeleteError(`Type "${user.username}" to confirm deletion.`);
      return;
    }
    startTransition(async () => {
      const res = await deleteUserAction({
        userId: user.id,
        adminPassword: deleteAdminPassword,
      });
      if (!res.ok) {
        setDeleteError(res.error ?? "Could not delete user.");
        return;
      }
      router.push("/admin/users");
      router.refresh();
    });
  };

  const handleViewDoc = async (doc: AdminUserDocument) => {
    setLoadingDocId(doc.id);
    const res = await getSignedDocumentUrlAction(doc.storage_path);
    setLoadingDocId(null);
    if (!res.ok || !res.url) {
      setErrorMsg(res.error ?? "Could not load document preview.");
      return;
    }
    setPreviewDoc({ doc, signedUrl: res.url });
  };

  return (
    <AdminShell title={user.full_name || user.username}>
      <div className="space-y-[var(--space-6)]">
        {toastMsg && (
          <div className="fixed bottom-6 right-6 z-50">
            <Toast
              variant="success"
              message={toastMsg}
              onClose={() => setToastMsg(null)}
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/users"
            className="inline-flex min-h-10 items-center gap-1.5 ds-small font-medium text-text-muted hover:text-navy"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Users</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant={user.role === "admin" ? "warning" : "info"}>
              {user.role === "admin" ? "Admin" : "Customer"}
            </StatusBadge>
            <ButtonLink
              variant="outline"
              size="sm"
              href={`tel:${user.phone.replace(/\s+/g, "")}`}
            >
              <Phone size={14} aria-hidden="true" />
              <span>Call</span>
            </ButtonLink>
            <ButtonLink
              variant="outline"
              size="sm"
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={14} aria-hidden="true" />
              <span>WhatsApp</span>
            </ButtonLink>
          </div>
        </div>

        {errorMsg && <Alert variant="error" title={errorMsg} />}

        <div className="grid grid-cols-1 gap-[var(--space-6)] lg:grid-cols-12">
          {/* Left column: Profile + Security Controls */}
          <div className="lg:col-span-5 space-y-[var(--space-6)]">
            {/* Edit Profile */}
            <form
              onSubmit={handleSaveProfile}
              className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]"
            >
              <Heading as="h2" variant="h4">
                Profile Details
              </Heading>
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                label="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <PhoneInput
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <Text variant="caption" muted>
                Joined {formatIndiaDate(user.created_at)}
              </Text>
              <Button type="submit" variant="primary" disabled={isPending}>
                Save Profile
              </Button>
            </form>

            {/* Reset Password */}
            <form
              onSubmit={handleResetPassword}
              className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]"
            >
              <Heading as="h2" variant="h4">
                Reset Password
              </Heading>
              <PasswordInput
                label="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                required
              />
              <Button type="submit" variant="outline" disabled={isPending}>
                <KeyRound size={15} aria-hidden="true" />
                <span>Update Password</span>
              </Button>
            </form>

            {/* Role & Danger Zone */}
            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
              <Heading as="h2" variant="h4">
                Role &amp; Account Access
              </Heading>
              {isSelf && (
                <Alert
                  variant="info"
                  title="This is your active admin account"
                  description="Role changes and deletion are disabled on your own account."
                />
              )}
              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant={user.role === "admin" ? "outline" : "primary"}
                  disabled={isSelf || isPending}
                  onClick={() => {
                    setRoleError(null);
                    setRoleAdminPassword("");
                    setRoleModalOpen(true);
                  }}
                >
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>
                    {user.role === "admin"
                      ? "Remove Admin Access"
                      : "Promote to Admin"}
                  </span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="border-error/40 text-error hover:bg-error-bg"
                  disabled={isSelf || isPending}
                  onClick={() => {
                    setDeleteError(null);
                    setDeleteConfirmUsername("");
                    setDeleteAdminPassword("");
                    setDeleteModalOpen(true);
                  }}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  <span>Delete User</span>
                </Button>
              </div>
            </section>
          </div>

          {/* Right column: Applications & Uploaded Documents Vault */}
          <div className="lg:col-span-7 space-y-[var(--space-6)]">
            {/* Applications */}
            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
              <Heading as="h2" variant="h4">
                Applications ({applications.length})
              </Heading>
              {applications.length === 0 ? (
                <Text variant="small" muted>
                  No applications submitted by this user yet.
                </Text>
              ) : (
                <ul className="divide-y divide-border">
                  {applications.map((app) => (
                    <li
                      key={app.id}
                      className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="ds-caption font-semibold text-primary-600">
                            {app.reference_no}
                          </span>
                          <ApplicationStatusBadge status={app.status} />
                        </div>
                        <div className="ds-small font-semibold text-navy truncate">
                          {app.service_name_snapshot}
                        </div>
                        <div className="ds-caption text-text-muted">
                          {formatIndiaDate(app.created_at)} ·{" "}
                          {formatINR(app.fee_snapshot)}
                        </div>
                      </div>
                      <Link
                        href={`/admin/applications/${app.id}`}
                        className="inline-flex min-h-10 items-center gap-1 rounded-pill border border-border px-3.5 ds-caption font-semibold text-navy hover:bg-primary-50"
                      >
                        <span>Open</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Documents Vault */}
            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
              <Heading as="h2" variant="h4">
                Uploaded Documents ({documents.length})
              </Heading>
              {documents.length === 0 ? (
                <Text variant="small" muted>
                  No documents uploaded by this user yet.
                </Text>
              ) : (
                <ul className="divide-y divide-border">
                  {documents.map((doc) => (
                    <li
                      key={doc.id}
                      className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-primary-50 text-primary-600">
                          <FileText size={18} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="ds-small font-semibold text-navy truncate">
                            {doc.document_name_snapshot}
                          </div>
                          <div className="ds-caption text-text-muted truncate">
                            {doc.file_name} ({formatFileSize(doc.size_bytes)})
                          </div>
                          <div className="ds-caption text-primary-600 truncate">
                            {doc.application_reference_no} ·{" "}
                            {doc.service_name_snapshot}
                          </div>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        loading={loadingDocId === doc.id}
                        disabled={loadingDocId === doc.id}
                        onClick={() => handleViewDoc(doc)}
                      >
                        <Eye size={14} aria-hidden="true" />
                        <span>View</span>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* Role Change Modal (Requires Admin Password) */}
      <Modal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title={
          user.role === "admin" ? "Remove Admin Access" : "Promote to Admin"
        }
      >
        <form onSubmit={handleConfirmRoleChange} className="space-y-4">
          <Text variant="small" muted>
            {user.role === "admin"
              ? `Remove admin privileges from ${user.full_name || user.username}? They will only have standard customer access.`
              : `Grant full Akshaya Centre admin access to ${user.full_name || user.username}?`}
          </Text>
          {roleError && <Alert variant="error" title={roleError} />}
          <PasswordInput
            label="Enter Your Current Admin Password"
            value={roleAdminPassword}
            onChange={(e) => setRoleAdminPassword(e.target.value)}
            placeholder="Your password"
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRoleModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={isPending}>
              Confirm
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete User Modal (Requires Username + Admin Password) */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete User Account"
      >
        <form onSubmit={handleConfirmDelete} className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-md bg-error-bg p-3 text-error">
            <ShieldAlert size={18} className="shrink-0 mt-0.5" />
            <p className="ds-small">
              This permanently deletes{" "}
              <strong>{user.full_name || user.username}</strong>, all of their
              applications, and all uploaded documents. This cannot be undone.
            </p>
          </div>
          {deleteError && <Alert variant="error" title={deleteError} />}
          <Input
            label={`Type "${user.username}" to confirm`}
            value={deleteConfirmUsername}
            onChange={(e) => setDeleteConfirmUsername(e.target.value)}
            placeholder={user.username}
            required
          />
          <PasswordInput
            label="Enter Your Current Admin Password"
            value={deleteAdminPassword}
            onChange={(e) => setDeleteAdminPassword(e.target.value)}
            placeholder="Your password"
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="outline"
              className="border-error/40 text-error hover:bg-error-bg"
              loading={isPending}
            >
              Permanently Delete
            </Button>
          </div>
        </form>
      </Modal>

      {previewDoc && (
        <DocumentLightbox
          doc={previewDoc.doc}
          signedUrl={previewDoc.signedUrl}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </AdminShell>
  );
}
