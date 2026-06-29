"use client";

import { useState, type FormEvent } from "react";
import type { CreateMemberInput, Member, MembershipType } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

interface MemberFormProps {
  initial?: Member;
  onSubmit: (data: CreateMemberInput) => Promise<void>;
  onCancel: () => void;
}

const membershipOptions = [
  { value: "premium", label: "Premium" },
  { value: "standard", label: "Standard" },
];

export function MemberForm({ initial, onSubmit, onCancel }: MemberFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [membershipType, setMembershipType] = useState<MembershipType>(
    initial?.membership_type ?? "standard"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit({ name, email, phone, membership_type: membershipType });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}
      <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
      <Input
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
      <Select
        label="Membership Type"
        value={membershipType}
        onChange={(e) => setMembershipType(e.target.value as MembershipType)}
        options={membershipOptions}
      />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {initial ? "Save Changes" : "Add Member"}
        </Button>
      </div>
    </form>
  );
}
