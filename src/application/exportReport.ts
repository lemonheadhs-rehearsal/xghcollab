import type { Order } from '../domain/order.js';

const COLUMNS = 'order_id,customer_id,region,placed_at,sku,quantity,unit_price_cents';

// A spreadsheet treats a cell that starts with =, + or @ as a formula, and a
// leading tab or carriage return is a trigger as well: the spreadsheet may
// skip the whitespace and then evaluate what follows. All six are guarded.
const RISKY_PREFIX = /^[=+\-@\t\r]/;

// One cell, made safe to put in a spreadsheet. A value that starts with a
// formula character is prefixed with an apostrophe, which the spreadsheet
// reads as "this is text". A value that contains a comma, a quote or a
// newline is quoted, with its quotes doubled.
function csvCell(value: string): string {
  const safe = RISKY_PREFIX.test(value) ? `'${value}` : value;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(orders: Order[]): string {
  const rows: string[] = [];
  for (const order of orders) {
    for (const line of order.lines) {
      rows.push(
        [
          order.id,
          order.customerId,
          order.region,
          order.placedAt,
          line.sku,
          String(line.quantity),
          String(line.unitPriceCents),
        ]
          .map((value) => csvCell(String(value)))
          .join(','),
      );
    }
  }
  return [COLUMNS, ...rows].join('\n');
}

// A filter bound is an ISO timestamp, or a Date that is normalised to one.
// The orders carry ISO timestamps too, so the comparison stays a plain
// string comparison and no order is ever re-parsed.
function toBound(value: string | Date | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  return value;
}

// Deliberate. A loose type in a public signature is the kind of thing that
// hides a real bug for a year. The disable comment below silences ESLint -
// and the scanners do not honour eslint disable comments, so they still
// find it. That is the lesson Lab 06 is built on.
export function exportOrderCsv(
  orders: Order[],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  filter?: { placedFrom?: any; placedTo?: string },
): string {
  const from = toBound(filter?.placedFrom as string | Date | undefined);
  const to = filter?.placedTo;
  const selected = orders.filter((order) => {
    if (from !== undefined && order.placedAt < from) {
      return false;
    }
    if (to !== undefined && order.placedAt > to) {
      return false;
    }
    return true;
  });
  return toCsv(selected);
}
