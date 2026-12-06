
import { betterAuth } from "better-auth";
import { admin as adminPlugin } from "better-auth/plugins";
import { db } from "@/lib/db";

import {
  ac,
  adminRole,
  managerRole,
  customerRole,
} from "@/lib/permission";

import { dash } from "@better-auth/infra";
export const auth = betterAuth({
  database: db,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },

  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:3001",
  ],

  plugins: [
    adminPlugin({
      ac,

      roles: {
        admin: adminRole,
        manager: managerRole,
        customer: customerRole,
      },

      defaultRole: "customer",
      adminRoles: ["admin"],
    }),
  ],
});


