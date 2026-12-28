import { useRef, useState, type FormEvent } from "react";
import { FileUp, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PARTY_CONTRACT_MAX_BYTES,
  PARTY_CONTRACT_MIME,
  PARTY_CONTRACT_TITLE_MAX,
  type PartyContractGate,
} from "@/lib/party-contract";

/**
 * "Your own contract" (2026-12-28) — the same card on the buyer's dossier
 * page and on the supplier's: a PDF, an optional title, and it goes to the
 * other party for signature.
 *
 * `state` is what the server said when the page loaded — `ok`, or why the
 * form is not there. The route asks again on upload; this only decides what
 * to show. A closed dossier, or a reader who may not bring one, sees nothing.
 */
export function OwnContractCard({
  state,
  endpoint,
  dealId,
  onCreated,
}: {
  state: PartyContractGate | null;
  /** /api/party-contract for a buyer, /api/portal/party-contract for a supplier. */
  endpoint: string;
  dealId: string;
  onCreated: (contractId: string) => void;
}) {
  const { t } = useTranslation();
  const fileInput = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);

  if (state === null || state === "closed") return null;

  const pick = (picked: File | null) => {
    setRefusal(null);
    // Said before a byte leaves: the server repeats both checks.
    if (picked && picked.type !== PARTY_CONTRACT_MIME) {
      setFile(null);
      setRefusal("not_pdf");
      return;
    }
    if (picked && picked.size > PARTY_CONTRACT_MAX_BYTES) {
      setFile(null);
      setRefusal("too_large");
      return;
    }
    setFile(picked);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !file) return;
    setBusy(true);
    setRefusal(null);
    try {
      const form = new FormData();
      form.set("dealId", dealId);
      form.set("title", title);
      form.set("file", file);
      const response = await fetch(endpoint, { method: "POST", body: form });
      const body = (await response.json().catch(() => null)) as {
        error?: string;
        contract?: { id: string };
      } | null;
      if (!response.ok || !body?.contract) {
        setRefusal(body?.error ?? "failed");
        return;
      }
      onCreated(body.contract.id);
    } catch {
      setRefusal("failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card-surface p-5">
      <h2 className="text-sm font-semibold">{t("ownContract.title")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("ownContract.intro")}</p>
      {state === "mandate_first" ? (
        <p className="mt-3 rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-muted-foreground">
          {t("ownContract.mandateFirst")}
        </p>
      ) : (
        <form className="mt-4 space-y-3" onSubmit={(e) => void submit(e)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="own-contract-file">{t("ownContract.file")}</Label>
              <Input
                id="own-contract-file"
                ref={fileInput}
                type="file"
                accept={PARTY_CONTRACT_MIME}
                onChange={(e) => pick(e.target.files?.[0] ?? null)}
                required
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="own-contract-title">{t("ownContract.titleLabel")}</Label>
              <Input
                id="own-contract-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={PARTY_CONTRACT_TITLE_MAX}
                placeholder={t("ownContract.titlePlaceholder")}
              />
            </div>
          </div>
          {refusal && (
            <p role="alert" className="text-sm text-destructive">
              {t(`ownContract.refused.${refusal}`, {
                defaultValue: t("ownContract.refused.failed"),
              })}
            </p>
          )}
          <Button type="submit" variant="gold" size="sm" disabled={busy || !file}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <FileUp className="size-4" />}
            {t("ownContract.submit")}
          </Button>
        </form>
      )}
    </div>
  );
}
