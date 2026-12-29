// Company details at contract time (2026-12-28) — the reads and the writes.
// The rule itself is src/lib/company-details.ts.
//
// A customer's details are its `organization_profile` (written in Paramètres
// by the workspace's owner, src/lib/settings-fns.ts). A supplier's are its
// `supplier_profile`, written here: by the supplier's own people in the
// portal, or by staff from its paperwork when it has no account.

import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/database";
import * as schema from "@/database/schema";
import {
  COMPANY_DETAIL_FIELDS,
  cleanCompanyDetails,
  companyDetailsComplete,
  companyDetailsGate,
  requiresCompanyDetails,
  sideView,
  toCompanyDetails,
  type CompanyDetailField,
  type CompanyDetails,
  type CompanyDetailsRefusal,
  type CompanySide,
  type ContractCompanies,
} from "@/lib/company-details";
import { CONTRACT_TYPE_SPECS } from "@/lib/contract-types";
import { logAudit } from "@/server/audit";

export type CompanyBook = {
  buyers: ReadonlyMap<string, CompanyDetails>;
  suppliers: ReadonlyMap<string, CompanyDetails>;
};

/** The details of every company on these lines, in two queries. A company
 *  with no row is simply absent: it has given nothing yet. */
export async function loadCompanies(
  lines: readonly { workspaceId: string; supplierId: string | null }[],
): Promise<CompanyBook> {
  const workspaceIds = [...new Set(lines.map((line) => line.workspaceId))];
  const supplierIds = [
    ...new Set(lines.map((line) => line.supplierId).filter((id): id is string => id !== null)),
  ];
  const [buyers, suppliers] = await Promise.all([
    workspaceIds.length
      ? db.query.organizationProfile.findMany({
          where: inArray(schema.organizationProfile.organizationId, workspaceIds),
        })
      : [],
    supplierIds.length
      ? db.query.supplierProfile.findMany({
          where: inArray(schema.supplierProfile.supplierId, supplierIds),
        })
      : [],
  ]);
  return {
    buyers: new Map(buyers.map((row) => [row.organizationId, toCompanyDetails(row)])),
    suppliers: new Map(suppliers.map((row) => [row.supplierId, toCompanyDetails(row)])),
  };
}

/**
 * What a contract's page shows about its two companies — null on a contract
 * that does not wait for them. `canEdit` says which of the two the READER may
 * fill; a supplier the dossier no longer points to (`supplierId` null) has
 * no row to write and reads as incomplete.
 */
export function contractCompanies(
  book: CompanyBook,
  contract: { type: schema.ContractType; organizationId: string },
  names: { buyer: string; supplier: string },
  supplierId: string | null,
  canEdit: { buyer: boolean; supplier: boolean },
): ContractCompanies | null {
  if (!requiresCompanyDetails(contract.type)) return null;
  const buyer = sideView(
    names.buyer,
    book.buyers.get(contract.organizationId) ?? null,
    canEdit.buyer,
  );
  const supplier = sideView(
    names.supplier,
    supplierId ? (book.suppliers.get(supplierId) ?? null) : null,
    canEdit.supplier && supplierId !== null,
  );
  return { buyer, supplier, ready: buyer.complete && supplier.complete };
}

/**
 * The enforcement: may a signature be put on this contract, as far as company
 * details go? Read fresh, at the moment of signing — the page ran the same
 * rule to choose what to show, and that was a courtesy.
 */
export async function companyDetailsVerdict(
  contract: { type: schema.ContractType; organizationId: string; dealId: string },
  side: CompanySide | "staff",
): Promise<"ok" | CompanyDetailsRefusal> {
  if (!requiresCompanyDetails(contract.type)) return "ok";
  const deal = await db.query.deal.findFirst({
    where: eq(schema.deal.id, contract.dealId),
    columns: { supplierId: true },
  });
  const supplierId = deal?.supplierId ?? null;
  const book = await loadCompanies([{ workspaceId: contract.organizationId, supplierId }]);
  return companyDetailsGate(contract.type, side, {
    buyer: companyDetailsComplete(book.buyers.get(contract.organizationId)),
    supplier: supplierId !== null && companyDetailsComplete(book.suppliers.get(supplierId)),
  });
}

/** One supplier's details, empty when it has given none. */
export async function supplierCompany(supplierId: string): Promise<CompanyDetails> {
  const row = await db.query.supplierProfile.findFirst({
    where: eq(schema.supplierProfile.supplierId, supplierId),
  });
  return toCompanyDetails(row);
}

/**
 * Write a supplier's details. The caller has already established the right
 * to: one of the supplier's own people (`requireSupplierSession`), or staff
 * holding `contracts`. Everything typed is cleaned by the one function the
 * customer's form goes through too.
 */
export async function saveSupplierCompany(
  supplierId: string,
  raw: Partial<Record<CompanyDetailField, unknown>>,
  actor: { userId: string; userName: string; as: "supplier" | "staff" },
): Promise<{ ok: true; complete: boolean } | { ok: false; reason: "not_found" }> {
  const supplier = await db.query.supplier.findFirst({
    where: eq(schema.supplier.id, supplierId),
    columns: { id: true, name: true },
  });
  if (!supplier) return { ok: false, reason: "not_found" };

  const wasComplete = companyDetailsComplete(await supplierCompany(supplierId));
  const details = cleanCompanyDetails(raw);
  const columns = {
    ...Object.fromEntries(
      COMPANY_DETAIL_FIELDS.map((field) => [field, details[field] === "" ? null : details[field]]),
    ),
    updatedBy: actor.userId,
    updatedAt: new Date(),
  } as Omit<typeof schema.supplierProfile.$inferInsert, "id" | "supplierId">;
  await db
    .insert(schema.supplierProfile)
    .values({ id: crypto.randomUUID(), supplierId, ...columns })
    .onConflictDoUpdate({ target: schema.supplierProfile.supplierId, set: columns });

  const complete = companyDetailsComplete(details);
  await logAudit({
    actorId: actor.userId,
    actorName: actor.userName,
    action: "supplier_profile.updated",
    target: supplier.name,
    detail: { by: actor.as, complete },
  });
  if (complete && !wasComplete) await announceReady({ kind: "supplier", supplierId });
  return { ok: true, complete };
}

export type SupplierCompany = {
  supplierId: string;
  name: string;
  details: CompanyDetails;
  missing: CompanyDetailField[];
};

/** The companies an account answers for, with what each has given — the
 *  portal's « Mon entreprise » page. Usually one. */
export async function listSupplierCompanies(
  supplierIds: readonly string[],
): Promise<SupplierCompany[]> {
  if (supplierIds.length === 0) return [];
  const [suppliers, profiles] = await Promise.all([
    db.query.supplier.findMany({
      where: inArray(schema.supplier.id, [...supplierIds]),
      columns: { id: true, name: true },
    }),
    db.query.supplierProfile.findMany({
      where: inArray(schema.supplierProfile.supplierId, [...supplierIds]),
    }),
  ]);
  return suppliers
    .map((supplier) => {
      const details = toCompanyDetails(profiles.find((row) => row.supplierId === supplier.id));
      return {
        supplierId: supplier.id,
        name: supplier.name,
        details,
        missing: sideView(supplier.name, details, true).missing,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

const OPEN_TO_SIGNATURE: readonly schema.ContractStatus[] = ["sent", "partially_signed"];

/**
 * A company has JUST completed its details. For every contract that was
 * waiting on them and is now open to signature — both companies in — tell
 * the other side, which may have been waiting: it was told once that the
 * contract awaited its signature, came, and could not sign.
 *
 * The same bell entry as then (`contract_to_sign`): it is the same fact,
 * true at last.
 */
export async function announceReady(
  side: { kind: "buyer"; workspaceId: string } | { kind: "supplier"; supplierId: string },
): Promise<void> {
  const waiting = CONTRACT_TYPE_SPECS.filter((spec) => requiresCompanyDetails(spec.type)).map(
    (spec) => spec.type,
  );
  const rows = await db
    .select({ contract: schema.contract, deal: schema.deal })
    .from(schema.contract)
    .innerJoin(schema.deal, eq(schema.deal.id, schema.contract.dealId))
    .where(
      and(
        inArray(schema.contract.status, [...OPEN_TO_SIGNATURE]),
        inArray(schema.contract.type, waiting),
        side.kind === "buyer"
          ? eq(schema.contract.organizationId, side.workspaceId)
          : eq(schema.deal.supplierId, side.supplierId),
      ),
    );
  if (rows.length === 0) return;
  const book = await loadCompanies(
    rows.map((row) => ({
      workspaceId: row.contract.organizationId,
      supplierId: row.deal.supplierId,
    })),
  );
  const ready = rows.filter(
    (row) =>
      companyDetailsComplete(book.buyers.get(row.contract.organizationId)) &&
      row.deal.supplierId !== null &&
      companyDetailsComplete(book.suppliers.get(row.deal.supplierId)),
  );
  if (ready.length === 0) return;

  // Only a line still to be signed is worth a bell.
  const other = side.kind === "buyer" ? "supplier" : "buyer";
  const pending = await db
    .select({ contractId: schema.contractParty.contractId })
    .from(schema.contractParty)
    .where(
      and(
        inArray(
          schema.contractParty.contractId,
          ready.map((row) => row.contract.id),
        ),
        eq(schema.contractParty.role, other),
        eq(schema.contractParty.signatureStatus, "pending"),
      ),
    );
  const owed = new Set(pending.map((row) => row.contractId));
  const { notifyUser } = await import("@/server/notify");
  for (const { contract, deal } of ready) {
    if (!owed.has(contract.id)) continue;
    const email = {
      subjectFr: `Le contrat ${contract.number} peut être signé`,
      subjectEn: `Contract ${contract.number} can now be signed`,
      bodyFr: `Les deux entreprises ont fourni leurs renseignements : le contrat ${contract.number} attend votre signature dans OSI.`,
      bodyEn: `Both companies have provided their details: contract ${contract.number} awaits your signature in OSI.`,
    };
    if (other === "buyer") {
      const request = deal.requestId
        ? await db.query.request.findFirst({
            where: eq(schema.request.id, deal.requestId),
            columns: { createdBy: true },
          })
        : undefined;
      if (!request?.createdBy) continue;
      await notifyUser({
        userId: request.createdBy,
        organizationId: contract.organizationId,
        type: "contract_to_sign",
        params: { number: contract.number },
        link: `/contrats/${contract.id}`,
        email,
      });
    } else if (deal.supplierId) {
      // Not the buyer's own people, should one also answer for this supplier
      // (one person, one side).
      const { supplierPeopleFor } = await import("@/server/signatures");
      for (const person of await supplierPeopleFor(deal.supplierId, deal.organizationId)) {
        await notifyUser({
          userId: person.userId,
          type: "contract_to_sign",
          params: { number: contract.number },
          link: `/portail/contrat/${contract.id}`,
          email,
        });
      }
    }
  }
}
