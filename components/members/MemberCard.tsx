"use client";

import type { Member } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface MemberCardProps {
  member: Member;
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
}

export function MemberCard({ member, onEdit, onDelete }: MemberCardProps) {
  const isPremium = member.membership_type === "premium";

  return (
    <article className="flex flex-col rounded-xl bg-card p-5 shadow-sm transition hover:shadow-md">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1e3a5f] text-sm font-semibold text-white">
            {member.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{member.name}</h3>
            <p className="text-sm text-slate-500">{member.email}</p>
          </div>
        </div>
        <Badge variant={isPremium ? "premium" : "standard"}>
          {isPremium ? "Premium" : "Standard"}
        </Badge>
      </div>

      <dl className="mb-4 space-y-1.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-400">Phone</dt>
          <dd className="font-medium text-slate-700">{member.phone}</dd>
        </div>
      </dl>

      <div className="mt-auto flex gap-2 pt-4">
        <Button
          variant="ghost"
          className="!px-2.5 !py-1.5 text-xs"
          onClick={() => onEdit(member)}
        >
          Edit
        </Button>
        <Button
          variant="ghost"
          className="!px-2.5 !py-1.5 text-xs !text-red-600 hover:!bg-red-50"
          onClick={() => onDelete(member)}
        >
          Delete
        </Button>
      </div>
    </article>
  );
}
