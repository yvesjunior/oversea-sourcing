import { useCallback, useId, useState } from "react";
import { CheckCircle2, FileText } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LegalBody } from "@/components/osi/LegalText";
import type { Language } from "@/i18n/config";
import type { LegalDocumentKey, LegalDocumentView } from "@/lib/legal";

// Read and accept (owner, 2026-12-28): "when creating an account the user
// needs to read and accept the terms". A box alone proves a click, so the box
// stays greyed until EACH document has been opened and scrolled to its end.
// One component for every place that asks: the sign-up form, the supplier's
// and the partner's invitation forms, and the acceptance page.

/** What a form needs to know: every text was scrolled to its end, and the
 *  box is ticked. Both true is the only state a form may submit. */
export type TermsState = { read: boolean; accepted: boolean };

/** How close to the bottom counts as the end — a few pixels of rounding. */
const END_TOLERANCE_PX = 12;

function atEnd(element: HTMLElement): boolean {
  return element.scrollTop + element.clientHeight >= element.scrollHeight - END_TOLERANCE_PX;
}

export function TermsAcceptance({
  documents,
  lang,
  value,
  onChange,
}: {
  documents: LegalDocumentView[];
  /** The language the documents are shown in — the form's own. */
  lang: Language;
  value: TermsState;
  onChange: (next: TermsState) => void;
}) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(lang);
  const checkboxId = useId();
  const [read, setRead] = useState<ReadonlySet<LegalDocumentKey>>(new Set());
  const [open, setOpen] = useState<LegalDocumentKey | null>(null);
  const [reachedEnd, setReachedEnd] = useState(false);

  // A text short enough to fit has no end to scroll to: it is read as shown.
  const measure = useCallback((element: HTMLDivElement | null) => {
    if (element && atEnd(element)) setReachedEnd(true);
  }, []);

  if (documents.length === 0) return null;

  const openDocument = documents.find((document) => document.key === open) ?? null;
  const allRead = documents.every((document) => read.has(document.key));
  const titles = new Intl.ListFormat(lang, { type: "conjunction" }).format(
    documents.map((document) =>
      lang === "fr" ? `« ${document.title[lang]} »` : `“${document.title[lang]}”`,
    ),
  );

  const markRead = (key: LegalDocumentKey) => {
    const next = new Set(read).add(key);
    setRead(next);
    setOpen(null);
    onChange({
      read: documents.every((document) => next.has(document.key)),
      accepted: value.accepted,
    });
  };

  return (
    <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-3">
      <p className="text-sm font-medium">{t("legal.accept.title")}</p>
      <ul className="space-y-2">
        {documents.map((document) => {
          const done = read.has(document.key);
          return (
            <li key={document.key} className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="flex min-w-0 flex-1 basis-40 items-center gap-2 text-sm">
                {done ? (
                  <CheckCircle2 className="size-4 shrink-0 text-emerald-600" aria-hidden />
                ) : (
                  <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                )}
                <span className="truncate">{document.title[lang]}</span>
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setReachedEnd(false);
                  setOpen(document.key);
                }}
              >
                {done ? t("legal.accept.readAgain") : t("legal.accept.read")}
              </Button>
            </li>
          );
        })}
      </ul>

      <div className="flex items-start gap-2">
        <Checkbox
          id={checkboxId}
          className="mt-0.5"
          checked={value.accepted}
          disabled={!allRead}
          onCheckedChange={(checked) => onChange({ read: allRead, accepted: checked === true })}
        />
        <label
          htmlFor={checkboxId}
          className={allRead ? "text-sm" : "text-sm text-muted-foreground"}
        >
          {t("legal.accept.checkbox", { documents: titles })}
        </label>
      </div>
      {!allRead && <p className="text-xs text-muted-foreground">{t("legal.accept.readFirst")}</p>}

      <Dialog open={openDocument !== null} onOpenChange={(next) => !next && setOpen(null)}>
        {openDocument && (
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{openDocument.title[lang]}</DialogTitle>
              <DialogDescription>
                {t("legal.version", { version: openDocument.version ?? 0 })}
              </DialogDescription>
            </DialogHeader>
            <div
              ref={measure}
              tabIndex={0}
              onScroll={(event) => {
                if (atEnd(event.currentTarget)) setReachedEnd(true);
              }}
              className="max-h-[55vh] overflow-y-auto rounded-md border border-border p-4"
            >
              <LegalBody body={openDocument.body[lang]} />
            </div>
            <DialogFooter className="items-center gap-2 sm:justify-between">
              <p className="text-xs text-muted-foreground">
                {reachedEnd ? t("legal.accept.endReached") : t("legal.accept.scrollHint")}
              </p>
              <Button
                type="button"
                disabled={!reachedEnd}
                onClick={() => markRead(openDocument.key)}
              >
                {t("legal.accept.markRead")}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
