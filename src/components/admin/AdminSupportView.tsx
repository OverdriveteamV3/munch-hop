"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminStore } from "@/stores/use-admin-store";
import { useState } from "react";

export function AdminSupportView() {
  const tickets = useAdminStore((s) => s.supportTickets);
  const updateStatus = useAdminStore((s) => s.updateTicketStatus);
  const assignTicket = useAdminStore((s) => s.assignTicket);
  const addNote = useAdminStore((s) => s.addTicketNote);
  const [selected, setSelected] = useState(tickets[0]?.id ?? "");
  const [note, setNote] = useState("");

  const ticket = tickets.find((t) => t.id === selected);

  return (
    <div className="space-y-4">
      <SectionIntro title="Support" description="Ticket inbox, disputes, and internal notes (demo)." />
      <div className="grid gap-4 lg:grid-cols-3">
        <ul className="space-y-2 lg:col-span-1">
          {tickets.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                className={`w-full rounded-lg border p-3 text-left text-sm ${
                  selected === t.id ? "border-primary bg-muted/50" : ""
                }`}
                onClick={() => setSelected(t.id)}
              >
                <p className="font-medium">{t.subject}</p>
                <p className="text-xs text-muted-foreground">
                  {t.category} · {t.status}
                </p>
              </button>
            </li>
          ))}
        </ul>
        {ticket ? (
          <div className="space-y-3 rounded-xl border bg-card p-4 lg:col-span-2">
            <h3 className="text-lg font-semibold">{ticket.subject}</h3>
            <p className="text-sm text-muted-foreground">
              {ticket.category} · {ticket.status}
              {ticket.relatedOrderId ? ` · ${ticket.relatedOrderId}` : ""}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={() => updateStatus(ticket.id, "in_progress")}>
                In progress
              </Button>
              <Button type="button" size="sm" variant="secondary" onClick={() => updateStatus(ticket.id, "resolved")}>
                Resolve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => assignTicket(ticket.id, "Casey N.")}
              >
                Assign to Casey
              </Button>
            </div>
            <ul className="space-y-2 text-sm">
              {ticket.notes.map((n, i) => (
                <li key={i} className="rounded-lg bg-muted/40 p-2">
                  {n.internal ? <span className="text-xs text-amber-700">Internal · </span> : null}
                  {n.body}
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <Input
                placeholder="Internal note…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <Button
                type="button"
                onClick={() => {
                  if (!note.trim()) return;
                  addNote(ticket.id, note, true);
                  setNote("");
                }}
              >
                Add note
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}