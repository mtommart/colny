import { flatsTable, type Flat } from "@workspace/db";

export function flatLabel(flat: Pick<Flat, "tower" | "unitNumber">): string {
  return `${flat.tower} - ${flat.unitNumber}`;
}

export const flatLabelColumns = {
  tower: flatsTable.tower,
  unitNumber: flatsTable.unitNumber,
};
