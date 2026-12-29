// OSI's commission grid, edited whole (2026-12-28): one line per bracket —
// from this transaction amount up, this rate. The example under it runs both
// methods on the draft, so whoever chooses between "whole amount" and "by
// bracket" sees what the choice does before saving anything.

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  computeCommission,
  gridProblem,
  MAX_BRACKETS,
  type CommissionBracket,
  type FeeMethod,
} from "@/lib/commission";
import { saveCommissionGridFn, type GridView } from "@/lib/commission-fns";
import { formatDayTime } from "@/lib/instant";

/** A line as typed: text until it is saved, so "2,5" can be mid-typed. */
type Row = { id: number; from: string; rate: string };

/** An empty field is not a zero: it is a field nobody filled. */
const toNumber = (text: string) => {
  const clean = text.trim().replace(/\s/g, "").replace(",", ".");
  return clean === "" ? Number.NaN : Number(clean);
};

function toGrid(rows: readonly Row[]): CommissionBracket[] {
  return rows.map((row) => ({
    fromCents: Math.round(toNumber(row.from) * 100),
    rateBps: Math.round(toNumber(row.rate) * 100),
  }));
}

const toRows = (grid: readonly CommissionBracket[]): Row[] =>
  grid.map((bracket, index) => ({
    id: index,
    from: String(bracket.fromCents / 100),
    rate: String(bracket.rateBps / 100),
  }));

export function CommissionGridEditor({
  view,
  method,
  onSaved,
}: {
  view: GridView;
  /** The method in force — marked in the example. */
  method: FeeMethod;
  onSaved: () => void;
}) {
  const { t, i18n } = useTranslation();
  const [rows, setRows] = useState<Row[]>(() => toRows(view.grid));
  const [nextId, setNextId] = useState(view.grid.length);
  const [example, setExample] = useState("100000");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const grid = toGrid(rows);
  const problem = gridProblem(grid);
  const dirty = JSON.stringify(grid) !== JSON.stringify(view.grid);
  const number = (value: number) =>
    value.toLocaleString(i18n.language, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const change = (id: number, patch: Partial<Row>) => {
    setMessage(null);
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const result = await saveCommissionGridFn({ data: { grid } });
      if (result.ok) {
        setMessage({ text: t("platformSettings.grid.saved"), error: false });
        onSaved();
      } else {
        setMessage({ text: t(`platformSettings.grid.problem.${result.problem}`), error: true });
      }
    } finally {
      setSaving(false);
    }
  };

  const exampleCents = Math.round(toNumber(example) * 100);
  const exampleFee = (which: FeeMethod) =>
    problem === null && Number.isFinite(exampleCents) && exampleCents >= 0
      ? number(computeCommission(exampleCents, grid, which).feeCents / 100)
      : "—";

  return (
    <div className="border-t border-border py-4">
      <h3 className="text-sm font-semibold">{t("platformSettings.grid.title")}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{t("platformSettings.grid.hint")}</p>

      <div className="mt-3 space-y-2">
        <div className="grid grid-cols-[minmax(0,12rem)_7rem_auto] gap-2 text-[11px] font-semibold text-muted-foreground uppercase">
          <span>{t("platformSettings.grid.from")}</span>
          <span>{t("platformSettings.grid.rate")}</span>
          <span />
        </div>
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="grid grid-cols-[minmax(0,12rem)_7rem_auto] items-center gap-2"
          >
            <Input
              aria-label={`${t("platformSettings.grid.from")} ${index + 1}`}
              inputMode="decimal"
              value={row.from}
              // The first bracket starts at 0: that is what "from" means.
              disabled={index === 0}
              onChange={(e) => change(row.id, { from: e.target.value })}
              className="h-8 text-right tabular-nums"
            />
            <Input
              aria-label={`${t("platformSettings.grid.rate")} ${index + 1}`}
              inputMode="decimal"
              value={row.rate}
              onChange={(e) => change(row.id, { rate: e.target.value })}
              className="h-8 text-right tabular-nums"
            />
            {index === 0 ? (
              <span />
            ) : (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="justify-self-start"
                aria-label={t("platformSettings.grid.remove")}
                title={t("platformSettings.grid.remove")}
                onClick={() => {
                  setMessage(null);
                  setRows((current) => current.filter((other) => other.id !== row.id));
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={rows.length >= MAX_BRACKETS}
          onClick={() => {
            setMessage(null);
            setRows((current) => [...current, { id: nextId, from: "", rate: "" }]);
            setNextId(nextId + 1);
          }}
        >
          <Plus className="size-4" /> {t("platformSettings.grid.add")}
        </Button>
        <Button
          size="sm"
          disabled={!dirty || saving || problem !== null}
          onClick={() => void save()}
        >
          {t("platformSettings.grid.save")}
        </Button>
      </div>

      {dirty && problem ? (
        <p role="alert" className="mt-2 text-[11px] font-medium text-destructive">
          {t(`platformSettings.grid.problem.${problem}`)}
        </p>
      ) : null}
      {message ? (
        <p
          role={message.error ? "alert" : "status"}
          className={`mt-2 text-[11px] font-medium ${message.error ? "text-destructive" : "text-success"}`}
        >
          {message.text}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md bg-secondary/50 px-3 py-2 text-xs">
        <Label htmlFor="grid-example" className="text-xs font-medium">
          {t("platformSettings.grid.example")}
        </Label>
        <Input
          id="grid-example"
          inputMode="decimal"
          value={example}
          onChange={(e) => setExample(e.target.value)}
          className="h-7 w-32 text-right tabular-nums"
        />
        {(["whole", "progressive"] as const).map((which) => (
          <span
            key={which}
            className={which === method ? "font-semibold" : "text-muted-foreground"}
          >
            {t(
              which === "whole"
                ? "platformSettings.grid.exampleWhole"
                : "platformSettings.grid.exampleProgressive",
              {
                fee: exampleFee(which),
              },
            )}
            {which === method ? ` (${t("platformSettings.grid.exampleCurrent")})` : ""}
          </span>
        ))}
      </div>

      <p className="mt-2 text-[11px] text-muted-foreground">
        {view.updatedAt
          ? t("platformSettings.grid.lastChanged", {
              date: formatDayTime(view.updatedAt, i18n.language),
            })
          : t("platformSettings.grid.usingDefault")}
      </p>
    </div>
  );
}
