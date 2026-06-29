"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { EntityAvatar } from "@/components/shared/EntityAvatar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Alert } from "@/components/ui/Alert";

export default function ProfilePage() {
  const [name, setName] = useState("Sarah Johnson");
  const [email, setEmail] = useState("sarah@library.com");
  const [phone, setPhone] = useState("555-0101");
  const [address, setAddress] = useState("456 Library Lane, Booktown, BT 20002");
  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function handlePasswordChange() {
    setShowPassword(false);
    setPasswords({ current: "", new: "", confirm: "" });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        emoji="👤"
        title="Profile"
        description="Manage your account information and preferences."
        action={<Button variant="secondary" onClick={() => setShowPassword(true)}>Change Password</Button>}
      />
      {saved && <Alert type="success" message="Profile updated successfully!" onDismiss={() => setSaved(false)} />}

      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-col items-center gap-4 rounded-xl bg-card p-8 shadow-sm sm:flex-row sm:items-start">
          <EntityAvatar name={name} size="xl" className="!h-24 !w-24 !text-2xl" />
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-2xl font-bold text-navy">{name}</h2>
            <p className="text-sm text-accent">Head Librarian · Administrator</p>
            <p className="mt-2 text-sm text-slate-500">{email}</p>
            <Button variant="secondary" className="mt-4 !text-xs">📷 Change Photo</Button>
          </div>
        </div>

        <form onSubmit={handleSave} className="rounded-xl bg-card p-6 shadow-sm">
          <h3 className="mb-5 font-semibold text-navy">Edit Profile</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Input label="Address" value={address} onChange={(e) => setAddress(e.target.value)} className="sm:col-span-2" />
          </div>
          <div className="mt-6 flex gap-3">
            <Button type="submit">Edit Profile</Button>
            <Button type="button" variant="secondary" onClick={() => setShowPassword(true)}>Change Password</Button>
          </div>
        </form>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Books Managed", value: "248", icon: "📚" },
            { label: "Members Served", value: "1,024", icon: "👥" },
            { label: "Days Active", value: "365", icon: "📅" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-card p-5 text-center shadow-sm">
              <span className="text-2xl">{stat.icon}</span>
              <p className="mt-2 text-2xl font-bold text-navy">{stat.value}</p>
              <p className="text-xs text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <Modal open={showPassword} onClose={() => setShowPassword(false)} title="Change Password">
        <div className="space-y-4">
          <Input label="Current Password" type="password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} />
          <Input label="New Password" type="password" value={passwords.new} onChange={(e) => setPasswords({ ...passwords, new: e.target.value })} />
          <Input label="Confirm New Password" type="password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowPassword(false)}>Cancel</Button>
            <Button onClick={handlePasswordChange}>Update Password</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
