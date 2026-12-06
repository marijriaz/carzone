
import { createAccessControl } from "better-auth/plugins/access";
import {
  defaultStatements,
  adminAc,
} from "better-auth/plugins/admin/access";

const statement = {
  ...defaultStatements,

  purchaseOrder: ["list", "updateStatus"],
  rentalBooking: ["list", "updateStatus"],
  carInventory: ["list", "create", "update", "delete"],
  managerAccount: ["list", "create", "updateRole"],
} as const;

export const ac = createAccessControl(statement);

export const adminRole = ac.newRole({
  ...adminAc.statements,

  purchaseOrder: ["list", "updateStatus"],
  rentalBooking: ["list", "updateStatus"],
  carInventory: ["list", "create", "update", "delete"],
  managerAccount: ["list", "create", "updateRole"],
});

export const managerRole = ac.newRole({
  purchaseOrder: ["list", "updateStatus"],
  rentalBooking: ["list", "updateStatus"],
  carInventory: ["list"],
});

export const customerRole = ac.newRole({});
