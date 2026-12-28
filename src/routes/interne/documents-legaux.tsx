// The legal documents, written and published by staff (2026-12-28, owner:
// "a way to edit those pages from the OSI dashboard").
//
// Five documents, each in French and English. A text is worked on as a
// DRAFT, then PUBLISHED as a new numbered version: published versions are
// never edited, so what an account accepted on a given day can always be
// shown again. Publishing a version of a document accounts accept (the two
// terms, the privacy policy) can ask every account to accept again — staff
// choose, each time.

import { useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ExternalLink, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LegalBody } from "@/components/osi/LegalText";
import { resolveLanguage, type Language } from "@/i18n/config";
import { requirePlatformFeature } from "@/lib/auth-guard";
import { formatDayTime } from "@/lib/instant";
import { LEGAL_BODY_MAX, LEGAL_SLUGS, LEGAL_TITLE_MAX, type LegalDocumentKey } from "@/lib/legal";
import {
  discardLegalDraftFn,
  getLegalAdminFn,
  publishLegalFn,
  saveLegalDraftFn,
  type LegalAdminDocument,
} from "@/lib/legal-admin-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/interne/documents-legaux")({
  beforeLoad: ({ context }) => requirePlatformFeature(context.session, "settings"),
  head: () => ({
    meta: [{ title: "Documents légaux | OSI" }, { name: "robots", content: "noindex" }],
  }),
  loader: async () => await getLegalAdminFn(),
  component: LegalDocuments,
});

type Text = { titleFr: string; titleEn: string; bodyFr: string; bodyEn: string };

/** What the editor opens on: the draft if there is one, else what is on the
 *  page today (the built-in text, for a document never published). */
function startingText(document: LegalAdminDocument): Text {
  if (document.draft) {
    const { titleFr, titleEn, bodyFr, bodyEn } = document.draft;
    return { titleFr, titleEn, bodyFr, bodyEn };
  }
  return {
    titleFr: document.current.title.fr,
    titleEn: document.current.title.en,
    bodyFr: document.current.body.fr,
    bodyEn: document.current.body.en,
  };
}

function sameText(a: Text, b: Text): boolean {
  return (
    a.titleFr === b.titleFr &&
    a.titleEn === b.titleEn &&
    a.bodyFr === b.bodyFr &&
    a.bodyEn === b.bodyEn
  );
}

function LegalDocuments() {
  const { t } = useTranslation();
  const { documents } = Route.useLoaderData();
  const [selected, setSelected] = useState<LegalDocumentKey>("terms_client");
  // What is typed and not saved, per document: switching document must not
  // lose it.
  const [edits, setEdits] = useState<Partial<Record<LegalDocumentKey, Text>>>({});

  const document = documents.find((candidate) => candidate.key === selected) ?? documents[0];
  if (!document) return null;

  return (
    <div className="mx-auto w-full max-w-6xl py-4">
      <h1 className="font-display text-2xl font-bold">{t("legalAdmin.title")}</h1>
      <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{t("legalAdmin.subtitle")}</p>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist">
        {documents.map((candidate) => {
          const active = candidate.key === document.key;
          return (
            <button
              key={candidate.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(candidate.key)}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "border-gold bg-gold/10 text-foreground"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {t(`legalAdmin.documents.${candidate.key}`)}
              <Badge variant={candidate.current.version === null ? "outline" : "secondary"}>
                {candidate.current.version === null
                  ? t("legalAdmin.neverPublished")
                  : t("legal.version", { version: candidate.current.version })}
              </Badge>
              {(candidate.draft || edits[candidate.key]) && (
                <Badge variant="outline">{t("legalAdmin.draftBadge")}</Badge>
              )}
            </button>
          );
        })}
      </div>

      <Editor
        key={document.key}
        document={document}
        text={edits[document.key] ?? startingText(document)}
        dirty={edits[document.key] !== undefined}
        onChange={(text) => setEdits((previous) => ({ ...previous, [document.key]: text }))}
        onSettled={() =>
          setEdits((previous) => {
            const next = { ...previous };
            delete next[document.key];
            return next;
          })
        }
      />
    </div>
  );
}

function Editor({
  document,
  text,
  dirty,
  onChange,
  onSettled,
}: {
  document: LegalAdminDocument;
  text: Text;
  /** Typed since the last save. */
  dirty: boolean;
  onChange: (text: Text) => void;
  /** The server now holds what the editor shows (saved, published, discarded). */
  onSettled: () => void;
}) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const uiLang = resolveLanguage(i18n.language);
  const [lang, setLang] = useState<Language>("fr");
  const [busy, setBusy] = useState<"save" | "discard" | "publish" | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [askAgain, setAskAgain] = useState(true);
  const [note, setNote] = useState("");

  const titleField = lang === "fr" ? "titleFr" : "titleEn";
  const bodyField = lang === "fr" ? "bodyFr" : "bodyEn";
  const published = document.current.version !== null;
  const nextVersion = (document.current.version ?? 0) + 1;
  const complete =
    text.titleFr.trim() !== "" &&
    text.titleEn.trim() !== "" &&
    text.bodyFr.trim() !== "" &&
    text.bodyEn.trim() !== "";
  // Publishing the very text that is on the page would only add a number.
  const unchanged =
    published &&
    sameText(text, {
      titleFr: document.current.title.fr,
      titleEn: document.current.title.en,
      bodyFr: document.current.body.fr,
      bodyEn: document.current.body.en,
    });

  const refused = (reason: string) =>
    setMessage({ kind: "error", text: t(`legalAdmin.refused.${reason}`) });

  const save = async () => {
    setBusy("save");
    setMessage(null);
    try {
      const result = await saveLegalDraftFn({ data: { key: document.key, ...text } });
      if (!result.ok) return refused(result.reason);
      await router.invalidate();
      onSettled();
      setMessage({ kind: "ok", text: t("legalAdmin.draftSaved") });
    } finally {
      setBusy(null);
    }
  };

  const discard = async () => {
    setBusy("discard");
    setMessage(null);
    try {
      if (document.draft) {
        const result = await discardLegalDraftFn({ data: { key: document.key } });
        if (!result.ok) return refused(result.reason);
        await router.invalidate();
      }
      onSettled();
      setMessage({ kind: "ok", text: t("legalAdmin.draftDiscarded") });
    } finally {
      setBusy(null);
    }
  };

  const publish = async () => {
    setBusy("publish");
    setMessage(null);
    try {
      const result = await publishLegalFn({
        data: { key: document.key, ...text, askAgain: published ? askAgain : true, note },
      });
      setPublishing(false);
      if (!result.ok) return refused(result.reason);
      await router.invalidate();
      onSettled();
      setNote("");
      setMessage({ kind: "ok", text: t("legalAdmin.published", { version: result.version }) });
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="card-surface mt-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-bold">{t(`legalAdmin.documents.${document.key}`)}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t(`legalAdmin.audience.${document.key}`)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {published
              ? t("legalAdmin.onPage", {
                  version: document.current.version,
                  date: formatDayTime(document.current.publishedAt ?? "", uiLang),
                })
              : t("legalAdmin.builtIn")}
            {document.acceptedCount !== null &&
              ` · ${t("legalAdmin.acceptedBy", { count: document.acceptedCount })}`}
          </p>
          {document.draft && (
            <p className="mt-1 text-xs text-muted-foreground">
              {t("legalAdmin.draftSince", {
                date: formatDayTime(document.draft.updatedAt, uiLang),
                name: document.draft.updatedByName ?? "—",
              })}
            </p>
          )}
        </div>
        <Button asChild variant="outline" size="sm">
          <Link
            to="/legal/$slug"
            params={{ slug: LEGAL_SLUGS[document.key] }}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink className="size-4" /> {t("legalAdmin.viewPage")}
          </Link>
        </Button>
      </div>

      <div className="mt-5 flex gap-2" role="tablist" aria-label={t("legalAdmin.language")}>
        {(["fr", "en"] as const).map((code) => (
          <button
            key={code}
            type="button"
            role="tab"
            aria-selected={lang === code}
            onClick={() => setLang(code)}
            className={cn(
              "cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium",
              lang === code
                ? "border-gold bg-gold/10 text-foreground"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {t(`legalAdmin.languages.${code}`)}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <div>
            <Label htmlFor="legal-title">{t("legalAdmin.titleLabel")}</Label>
            <Input
              id="legal-title"
              className="mt-1"
              value={text[titleField]}
              maxLength={LEGAL_TITLE_MAX}
              onChange={(event) => onChange({ ...text, [titleField]: event.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="legal-body">{t("legalAdmin.bodyLabel")}</Label>
            <Textarea
              id="legal-body"
              className="mt-1 min-h-[28rem] font-mono text-xs leading-relaxed"
              value={text[bodyField]}
              maxLength={LEGAL_BODY_MAX}
              spellCheck
              lang={lang}
              onChange={(event) => onChange({ ...text, [bodyField]: event.target.value })}
            />
            <p className="mt-1 text-xs text-muted-foreground">{t("legalAdmin.formatHint")}</p>
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium">{t("legalAdmin.preview")}</p>
          <div className="mt-1 max-h-[34rem] overflow-y-auto rounded-md border border-border p-4">
            <h3 className="font-display text-2xl font-semibold text-foreground">
              {text[titleField] || "—"}
            </h3>
            <LegalBody body={text[bodyField]} className="mt-4" />
          </div>
        </div>
      </div>

      {message && (
        <p
          role={message.kind === "error" ? "alert" : "status"}
          className={cn(
            "mt-4 text-sm",
            message.kind === "error"
              ? "text-destructive"
              : "text-emerald-700 dark:text-emerald-400",
          )}
        >
          {message.text}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={busy !== null || !dirty}
          onClick={() => void save()}
        >
          {busy === "save" && <Loader2 className="size-4 animate-spin" />}
          {t("legalAdmin.saveDraft")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={busy !== null || !(dirty || document.draft)}
          onClick={() => void discard()}
        >
          {t("legalAdmin.discardDraft")}
        </Button>
        <Button
          type="button"
          variant="gold"
          className="ml-auto"
          disabled={busy !== null || !complete || unchanged}
          onClick={() => {
            setAskAgain(true);
            setPublishing(true);
          }}
        >
          {t("legalAdmin.publish", { version: nextVersion })}
        </Button>
      </div>
      {!complete && (
        <p className="mt-2 text-right text-xs text-muted-foreground">
          {t("legalAdmin.incomplete")}
        </p>
      )}

      {document.history.length > 0 && (
        <div className="mt-8">
          <h3 className="text-sm font-bold">{t("legalAdmin.history")}</h3>
          <ul className="mt-2 divide-y divide-border text-sm">
            {document.history.map((version) => (
              <li key={version.version} className="flex flex-wrap items-baseline gap-x-3 py-2">
                <span className="font-medium">
                  {t("legal.version", { version: version.version })}
                </span>
                <span className="text-muted-foreground">
                  {t("legalAdmin.historyLine", {
                    date: formatDayTime(version.publishedAt, uiLang),
                    name: version.publishedByName ?? "—",
                  })}
                </span>
                {document.accepted && version.askedAgain && (
                  <Badge variant="outline">{t("legalAdmin.askedAgain")}</Badge>
                )}
                {version.note && (
                  <span className="basis-full text-xs text-muted-foreground">{version.note}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Dialog open={publishing} onOpenChange={(open) => busy === null && setPublishing(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t("legalAdmin.confirmTitle", {
                document: t(`legalAdmin.documents.${document.key}`),
                version: nextVersion,
              })}
            </DialogTitle>
            <DialogDescription>{t("legalAdmin.confirmText")}</DialogDescription>
          </DialogHeader>

          {document.accepted && !published && (
            <p className="rounded-md bg-muted p-3 text-sm">{t("legalAdmin.firstVersion")}</p>
          )}
          {document.accepted && published && (
            <div className="flex items-start gap-2 rounded-md bg-muted p-3">
              <Checkbox
                id="legal-ask-again"
                className="mt-0.5"
                checked={askAgain}
                onCheckedChange={(checked) => setAskAgain(checked === true)}
              />
              <div>
                <label htmlFor="legal-ask-again" className="text-sm font-medium">
                  {t("legalAdmin.askAgain")}
                </label>
                <p className="mt-1 text-xs text-muted-foreground">
                  {askAgain ? t("legalAdmin.askAgainOn") : t("legalAdmin.askAgainOff")}
                </p>
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="legal-note">{t("legalAdmin.noteLabel")}</Label>
            <Input
              id="legal-note"
              className="mt-1"
              value={note}
              maxLength={300}
              placeholder={t("legalAdmin.notePlaceholder")}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={busy !== null}
              onClick={() => setPublishing(false)}
            >
              {t("legalAdmin.cancel")}
            </Button>
            <Button
              type="button"
              variant="gold"
              disabled={busy !== null}
              onClick={() => void publish()}
            >
              {busy === "publish" && <Loader2 className="size-4 animate-spin" />}
              {t("legalAdmin.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
