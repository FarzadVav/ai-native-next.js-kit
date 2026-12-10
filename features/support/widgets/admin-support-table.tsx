"use client";

import { useState } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Separator } from "@/shared/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import SupportStatusBadge from "./support-status-badge";
import AdminAnswerTicketForm from "../forms/admin-answer-ticket-form";
import type { AdminSupportTicketDTO } from "../support.types";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type AdminSupportTableProps = {
  tickets: AdminSupportTicketDTO[];
  currentUserId: string;
};

function AdminSupportTable({ tickets, currentUserId }: AdminSupportTableProps) {
  const [selectedTicket, setSelectedTicket] = useState<AdminSupportTicketDTO | null>(null);

  return (
    <Flex direction="col" gap="md" className="w-full">
      <Flex direction="col" gap="sm">
        <Text variant="title">Tickets</Text>
        <Text variant="sub-text">
          {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"} recorded
        </Text>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticket</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Answered</TableHead>
              <TableHead className="text-end">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground py-8 text-center">
                  No support tickets found.
                </TableCell>
              </TableRow>
            ) : (
              tickets.map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell className="font-medium">
                    <Flex direction="col" gap="none">
                      <span>{ticket.title}</span>
                      <span className="text-muted-foreground font-mono text-xs">
                        {ticket.id.slice(0, 8)}
                      </span>
                    </Flex>
                  </TableCell>
                  <TableCell>
                    <Flex direction="col" gap="none">
                      <span>{ticket.user.name}</span>
                      <span className="text-muted-foreground text-xs">
                        {ticket.user.phoneNumber ?? ticket.user.email}
                      </span>
                    </Flex>
                  </TableCell>
                  <TableCell>
                    <SupportStatusBadge status={ticket.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {DATE_FORMATTER.format(new Date(ticket.createdAt))}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {ticket.answeredAt ? DATE_FORMATTER.format(new Date(ticket.answeredAt)) : "—"}
                  </TableCell>
                  <TableCell className="text-end">
                    <Button
                      type="button"
                      variant={ticket.status === "open" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      {ticket.status === "open" ? "Answer" : "Edit Answer"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog
        open={selectedTicket !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedTicket(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          {selectedTicket ? (
            <>
              <DialogHeader>
                <Flex alignItems="center" justifyBetween="space-between" gap="sm" wrap="wrap">
                  <DialogTitle>{selectedTicket.title}</DialogTitle>
                  <SupportStatusBadge status={selectedTicket.status} />
                </Flex>
                <DialogDescription>
                  From {selectedTicket.user.name} (
                  {selectedTicket.user.phoneNumber ?? selectedTicket.user.email}) ·{" "}
                  {DATE_FORMATTER.format(new Date(selectedTicket.createdAt))}
                </DialogDescription>
              </DialogHeader>

              <Flex direction="col" gap="md" className="w-full">
                <Flex direction="col" gap="sm" className="w-full">
                  <Text variant="sub-text">Description</Text>
                  <div className="bg-muted/40 rounded-xl border p-3 text-sm whitespace-pre-wrap">
                    {selectedTicket.description}
                  </div>
                </Flex>

                <Separator />

                <AdminAnswerTicketForm
                  key={selectedTicket.id}
                  ticket={selectedTicket}
                  currentUserId={currentUserId}
                  onSuccess={() => setSelectedTicket(null)}
                  onCancel={() => setSelectedTicket(null)}
                />
              </Flex>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Flex>
  );
}

export default AdminSupportTable;
