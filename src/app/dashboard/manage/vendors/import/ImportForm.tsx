"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Download, Loader2 } from "lucide-react";

import { importVendorsAction, type ImportReport } from "@/actions/vendor/import.actions";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { CATEGORIES, CATEGORY_META } from "@/lib/taxonomy";

const TEMPLATE_URL = `${ROUTES.manage.vendors}/import/template`;

export function ImportForm({ canPublish }: { canPublish: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [publish, setPublish] = useState(false);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const good = report?.rows.filter((row) => !row.errors.length).length ?? 0;
  const bad = (report?.rows.length ?? 0) - good;

  function run(mode: "check" | "save") {
    if (!file) return;
    const form = new FormData();
    form.set("file", file);
    form.set("mode", mode);
    form.set("publish", publish ? "yes" : "no");
    setError("");
    start(async () => {
      const result = await importVendorsAction(form);
      if (result.success && result.data) {
        setReport(result.data as ImportReport);
        setSaved(mode === "save");
      } else {
        setReport(null);
        setError(result.message);
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="font-medium">1. Download a template and fill it</p>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.filter((category) => category !== "OTHER").map((category) => (
            <li key={category}>
              <Button asChild variant="outline" className="w-full justify-start">
                <a href={`${TEMPLATE_URL}?category=${CATEGORY_META[category].slug}`} download>
                  <Download /> {CATEGORY_META[category].label}
                </a>
              </Button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary">
            <a href={TEMPLATE_URL} download>
              <Download /> All categories in one file
            </a>
          </Button>
          <Button asChild variant="secondary">
            <a href={`${TEMPLATE_URL}?guide=1`} download>
              <Download /> Guide
            </a>
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        <p className="font-medium">2. Choose the filled file and check it</p>
        <input
          type="file"
          accept=".xlsx"
          aria-label="Excel file"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setReport(null);
            setError("");
          }}
          className="block w-full max-w-md rounded-md border p-2 text-sm"
        />
        <Button type="button" onClick={() => run("check")} disabled={!file || pending}>
          {pending && <Loader2 className="animate-spin" />} Check file
        </Button>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      {report && (
        <div className="space-y-4">
          <p className="font-medium">
            {saved ? `${report.saved} vendors imported.` : `3. ${good} ready to import`}
            {bad > 0 && <span className="text-destructive"> {bad} with problems (not imported).</span>}
          </p>

          {!saved && good > 0 && (
            <div className="space-y-3">
              {canPublish && (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
                  Publish on the website immediately (otherwise they stay Pending)
                </label>
              )}
              <Button type="button" onClick={() => run("save")} disabled={pending}>
                {pending && <Loader2 className="animate-spin" />} Import {good} vendors
              </Button>
            </div>
          )}
          {saved && (
            <Button asChild variant="outline">
              <Link href={ROUTES.manage.vendors}>See vendors and add photos</Link>
            </Button>
          )}

          {report.fileErrors.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm text-destructive">
              {report.fileErrors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}

          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="p-2">Where</th>
                  <th className="p-2">Name</th>
                  <th className="p-2">Phone</th>
                  <th className="p-2">Rates</th>
                  <th className="p-2">Problems</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {report.rows.map((row) => (
                  <tr key={row.where} className="align-top">
                    <td className="p-2 whitespace-nowrap">{row.where}</td>
                    <td className="p-2">{row.name || "-"}</td>
                    <td className="p-2">{row.phone || "-"}</td>
                    <td className="p-2">{row.rates}</td>
                    <td className="p-2 text-destructive">{row.errors.join(" ") || <span className="text-muted-foreground">None</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
