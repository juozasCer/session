"use client";

import { useEffect, useState } from "react";
import { getProtectedData } from "@/actions/protected";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AccountActions } from "./account-actions";
import { Spinner } from "@/components/ui/spinner";

const parseUs = (s: string | undefined) =>
  s ? parseInt(s.replace("µs", "")) : null;

export function VerifyTable({
  rscMicroseconds,
}: {
  rscMicroseconds: number;
}) {
  const [client, setClient] = useState<number | null>(null);
  const [api, setApi] = useState<number | null>(null);
  const [action, setAction] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => setClient(parseUs(d?.verifyTime)));
    fetch("/api/protected")
      .then((r) => r.json())
      .then((d) => setApi(parseUs(d?.verifyTime)));
    getProtectedData().then((d) => {
      if ("verifyTime" in d) setAction(parseUs(d.verifyTime));
    });
  }, []);

  const rows = [
    { label: "Server component", context: "RSC", value: rscMicroseconds },
    {
      label: "Client component",
      context: "GET /api/auth/session",
      value: client,
    },
    { label: "API route", context: "GET /api/protected", value: api },
    { label: "Server Action", context: "getProtectedData()", value: action },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Session verification</CardTitle>
        <CardDescription>
          The same getSession() function called from four contexts
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Context</TableHead>
              <TableHead>Call</TableHead>
              <TableHead className="text-right">Duration</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ label, context, value }) => (
              <TableRow key={label}>
                <TableCell className="font-medium">{label}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {context}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {value === null ? <Spinner className="ml-auto" /> : `${value}µs`}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="justify-end">
        <AccountActions />
      </CardFooter>
    </Card>
  );
}