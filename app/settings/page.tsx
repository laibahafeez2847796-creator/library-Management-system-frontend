"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [libraryName, setLibraryName] = useState("Central Public Library");
  const [libraryAddress, setLibraryAddress] = useState("123 Book Street, Reading City, RC 10001");
  const [libraryEmail, setLibraryEmail] = useState("info@centrallibrary.com");
  const [libraryPhone, setLibraryPhone] = useState("+1 (555) 123-4567");
  const [theme, setTheme] = useState("light");
  const [emailNotif, setEmailNotif] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("30");

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="space-y-6">
      <PageHeader emoji="⚙️" title="Settings" description="Configure your library system preferences." />
      {saved && <Alert type="success" message="Settings saved successfully!" onDismiss={() => setSaved(false)} />}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl bg-card p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-navy"><span>🏛️</span> General Settings</h3>
          <div className="mt-4 space-y-4">
            <Input label="System Language" defaultValue="English (US)" readOnly />
            <Input label="Timezone" defaultValue="UTC-5 (Eastern Time)" readOnly />
            <div>
              <label className="block text-sm font-medium text-slate-700">Theme</label>
              <select value={theme} onChange={(e) => setTheme(e.target.value)} className="mt-1.5 w-full rounded-lg bg-background px-3 py-2 text-sm ring-1 ring-border/50 focus:outline-none focus:ring-2 focus:ring-accent/30">
                <option value="light">Light (Pastel)</option>
                <option value="dark">Dark</option>
                <option value="auto">System Auto</option>
              </select>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-card p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-navy"><span>📚</span> Library Information</h3>
          <div className="mt-4 space-y-4">
            <Input label="Library Name" value={libraryName} onChange={(e) => setLibraryName(e.target.value)} />
            <Input label="Address" value={libraryAddress} onChange={(e) => setLibraryAddress(e.target.value)} />
            <Input label="Contact Email" type="email" value={libraryEmail} onChange={(e) => setLibraryEmail(e.target.value)} />
            <Input label="Contact Phone" value={libraryPhone} onChange={(e) => setLibraryPhone(e.target.value)} />
          </div>
        </section>

        <section className="rounded-xl bg-card p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-navy"><span>🔔</span> Notification Settings</h3>
          <div className="mt-4 space-y-3">
            {[
              { label: "Email notifications", desc: "Due dates, overdue alerts, new books", state: emailNotif, set: setEmailNotif },
              { label: "Push notifications", desc: "Real-time browser alerts", state: pushNotif, set: setPushNotif },
              { label: "SMS notifications", desc: "Text message reminders", state: smsNotif, set: setSmsNotif },
            ].map((item) => (
              <label key={item.label} className="flex cursor-pointer items-center justify-between rounded-lg bg-background p-4">
                <div>
                  <p className="text-sm font-medium text-slate-700">{item.label}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
                <input type="checkbox" checked={item.state} onChange={(e) => item.set(e.target.checked)} className="h-4 w-4 accent-navy" />
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-card p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-navy"><span>🔒</span> Security Settings</h3>
          <div className="mt-4 space-y-4">
            <label className="flex cursor-pointer items-center justify-between rounded-lg bg-background p-4">
              <div>
                <p className="text-sm font-medium text-slate-700">Two-factor authentication</p>
                <p className="text-xs text-slate-400">Add an extra layer of security</p>
              </div>
              <input type="checkbox" checked={twoFactor} onChange={(e) => setTwoFactor(e.target.checked)} className="h-4 w-4 accent-navy" />
            </label>
            <div>
              <label className="block text-sm font-medium text-slate-700">Session Timeout (minutes)</label>
              <select value={sessionTimeout} onChange={(e) => setSessionTimeout(e.target.value)} className="mt-1.5 w-full rounded-lg bg-background px-3 py-2 text-sm ring-1 ring-border/50 focus:outline-none focus:ring-2 focus:ring-accent/30">
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="120">2 hours</option>
              </select>
            </div>
            <Button variant="secondary">Change Password</Button>
          </div>
        </section>

        <section className="rounded-xl bg-card p-6 shadow-sm lg:col-span-2">
          <h3 className="flex items-center gap-2 font-semibold text-navy"><span>💾</span> Backup & Restore</h3>
          <p className="mt-2 text-sm text-slate-500">Last backup: Jun 28, 2024 at 2:00 AM</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setSaved(true)}>📥 Create Backup</Button>
            <Button variant="secondary">📤 Restore from Backup</Button>
            <Button variant="ghost">⬇ Download Latest Backup</Button>
          </div>
        </section>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave}>Save Changes</Button>
      </div>
    </div>
  );
}
