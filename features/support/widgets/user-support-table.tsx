"use client";

import { useState } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import SupportStatusBadge from "./support-status-badge";
import type { SupportTicketDTO } from "../support.types";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type UserSupportTableProps = {
  tickets: SupportTicketDTO[];
};

function UserSupportTable({ tickets }: UserSupportTableProps) {
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketDTO | null>(null);

  return (
    <Flex direction="col" gap="md" alignItems="stretch">
      <Flex alignItems="center" justifyBetween="space-between" wrap="wrap">
        <Flex direction="col" gap="sm">
          <Text variant="title">My Tickets</Text>
          <Text variant="sub-text">
            {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"} submitted
          </Text>
        </Flex>

        <LinkButton href="/user/support/new">New Ticket</LinkButton>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticket</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Answered</TableHead>
              <TableHead className="text-end">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-muted-foreground py-8 text-center">
                  You have no support tickets yet.
                </TableCell>
              </TableRow>
            ) : (
              tickets.map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell className="font-medium">
                    <Flex direction="col" gap="none">
                      <Text>{ticket.title}</Text>
                      <Text variant="sub-text">{ticket.id.slice(0, 8)}</Text>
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
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      View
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
                  Submitted on {DATE_FORMATTER.format(new Date(selectedTicket.createdAt))}
                </DialogDescription>
              </DialogHeader>

              <Flex direction="col" gap="md" alignItems="stretch">
                <Flex direction="col" gap="sm">
                  <Text variant="sub-text">Description</Text>
                  <Text>{selectedTicket.description}</Text>
                </Flex>

                <Separator />

                <Flex direction="col" gap="sm" alignItems="stretch">
                  <Flex alignItems="center" justifyBetween="space-between">
                    <Text variant="sub-text">Admin Answer</Text>
                    {selectedTicket.answeredAt ? (
                      <Text variant="sub-text">
                        {DATE_FORMATTER.format(new Date(selectedTicket.answeredAt))}
                      </Text>
                    ) : null}
                  </Flex>

                  {selectedTicket.adminAnswer ? (
                    <Text>{selectedTicket.adminAnswer}</Text>
                  ) : (
                    <Text variant="sub-text">
                      No answer yet. Our support team will respond soon.
                    </Text>
                  )}
                </Flex>
              </Flex>

              <DialogFooter showCloseButton />
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Flex>
  );
}

export default UserSupportTable;
