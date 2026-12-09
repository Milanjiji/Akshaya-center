"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, ShieldCheck, User } from "lucide-react";
import { createAdminUserAction } from "@/app/actions/users";
import { formatIndiaDate } from "@/lib/format";
import type { AdminUserSummary } from "@/types/models";
import { AdminShell } from "@/components/ui/AdminShell";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatBlock } from "@/components/ui/Card";
import { Alert, EmptyState, Modal } from "@/components/ui/Feedback";
import {
  Input,
  PasswordInput,
  PhoneInput,
  SearchBar,
  Select,
} from "@/components/ui/Input";
import { Tabs } from "@/components/ui/Navigation";

export function AdminUsersClient({
  users,
  counts,
  activeRole,
  initialQuery,
}: {
  users: AdminUserSummary[];
  counts: { all: number; customer: number; admin: number };
  activeRole: "all" | "customer" | "admin";
  initialQuery: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [createOpen, setCreateOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "admin">("customer");
  const [adminPassword, setAdminPassword] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const updateParams = (nextRole: string, nextQuery: string) => {
    const sp = new URLSearchParams();
    if (nextRole && nextRole !== "all") sp.set("role", nextRole);
    if (nextQuery.trim()) sp.set("q", nextQuery.trim());
    const qs = sp.toString();
    router.push(qs ? `/admin/users?${qs}` : "/admin/users");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams(activeRole, query);
  };

  const resetCreateForm = () => {
    setFullName("");
    setUsername("");
    setPhone("");
    setPassword("");
    setRole("customer");
    setAdminPassword("");
    setCreateError(null);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    startTransition(async () => {
      const res = await createAdminUserAction({
        fullName,
        username,
        phone,
        password,
        role,
        adminPassword: role === "admin" ? adminPassword : undefined,
      });
      if (!res.ok) {
        setCreateError(res.error ?? "Could not create user.");
        return;
      }
      resetCreateForm();
      setCreateOpen(false);
      router.refresh();
    });
  };

  const tabItems = [
    { id: "all", label: `All (${counts.all})` },
    { id: "customer", label: `Customers (${counts.customer})` },
    { id: "admin", label: `Admins (${counts.admin})` },
  ];

  return (
    <AdminShell
      title="Users"
      actions={
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => {
            resetCreateForm();
            setCreateOpen(true);
          }}
        >
          <Plus size={16} aria-hidden="true" />
          <span>New User</span>
        </Button>
      }
    >
      <div className="space-y-[var(--space-6)]">
        {/* Stats */}
        <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-3">
          <StatBlock
            value={String(counts.all)}
            title="Total Users"
            description="Registered accounts"
            className="rounded-lg border border-border bg-surface p-[var(--space-4)]"
          />
          <StatBlock
            value={String(counts.customer)}
            title="Customers"
            description="Citizen accounts"
            className="rounded-lg border border-border bg-surface p-[var(--space-4)]"
          />
          <StatBlock
            value={String(counts.admin)}
            title="Admins"
            description="Staff with portal access"
            className="rounded-lg border border-border bg-surface p-[var(--space-4)]"
          />
        </div>

        {/* Filter Tabs + Search */}
        <div className="flex flex-col gap-[var(--space-4)] lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            items={tabItems}
            activeId={activeRole}
            onChange={(id) => updateParams(id, query)}
            scrollable
          />
          <form onSubmit={handleSearch} className="w-full lg:w-80">
            <SearchBar
              label="Search users"
              placeholder="Name, @username or phone (Enter)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
        </div>

        {/* Users List */}
        {users.length === 0 ? (
          <EmptyState
            title="No users found"
            description="Try a different search query or role filter."
          />
        ) : (
          <>
            {/* Mobile cards */}
            <div className="space-y-3 md:hidden">
              {users.map((u) => (
                <Link
                  key={u.id}
                  href={`/admin/users/${u.id}`}
                  className="block rounded-lg border border-border bg-surface p-[var(--space-4)] space-y-2 hover:border-primary-300 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="ds-body font-semibold text-navy truncate">
                      {u.full_name || u.username}
                    </span>
                    <StatusBadge
                      variant={u.role === "admin" ? "warning" : "info"}
                    >
                      {u.role === "admin" ? "Admin" : "Customer"}
                    </StatusBadge>
                  </div>
                  <div className="ds-small text-text-muted">
                    @{u.username} · {u.phone}
                  </div>
                  <div className="flex items-center justify-between ds-caption text-text-muted pt-1">
                    <span>{u.application_count} applications</span>
                    <span>Joined {formatIndiaDate(u.created_at)}</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto rounded-lg border border-border bg-surface">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface-alt ds-caption text-text-muted">
                    <th className="py-3 px-4 font-semibold">User</th>
                    <th className="py-3 px-4 font-semibold">Phone</th>
                    <th className="py-3 px-4 font-semibold">Role</th>
                    <th className="py-3 px-4 font-semibold">Applications</th>
                    <th className="py-3 px-4 font-semibold">Joined</th>
                    <th className="py-3 px-4 text-right font-semibold">
                      Manage
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((u) => (
                    <tr
                      key={u.id}
                      className="hover:bg-primary-50/30 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-primary-50 text-primary-600">
                            {u.role === "admin" ? (
                              <ShieldCheck size={16} aria-hidden="true" />
                            ) : (
                              <User size={16} aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="ds-small font-semibold text-navy truncate">
                              {u.full_name || u.username}
                            </div>
                            <div className="ds-caption text-text-muted">
                              @{u.username}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 ds-small text-text">
                        {u.phone}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge
                          variant={u.role === "admin" ? "warning" : "info"}
                        >
                          {u.role === "admin" ? "Admin" : "Customer"}
                        </StatusBadge>
                      </td>
                      <td className="py-3 px-4 ds-small font-medium text-navy">
                        {u.application_count}
                      </td>
                      <td className="py-3 px-4 ds-small text-text-muted">
                        {formatIndiaDate(u.created_at)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/admin/users/${u.id}`}
                          className="inline-flex min-h-10 items-center gap-1 rounded-pill border border-border px-3.5 ds-caption font-semibold text-navy hover:bg-primary-50"
                        >
                          <span>Manage</span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Create User Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New User"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          {createError && <Alert variant="error" title={createError} />}
          <Input
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Rajan Nair"
            required
          />
          <Input
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. rajan_nair"
            required
          />
          <PhoneInput
            label="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="98765 43210"
            required
          />
          <PasswordInput
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            required
          />
          <Select
            label="Role"
            value={role}
            onChange={(e) =>
              setRole(e.target.value === "admin" ? "admin" : "customer")
            }
            options={[
              { value: "customer", label: "Customer" },
              { value: "admin", label: "Admin" },
            ]}
          />
          {role === "admin" && (
            <PasswordInput
              label="Your Current Admin Password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Confirm your password to grant admin access"
              required
            />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={isPending}>
              Create User
            </Button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
