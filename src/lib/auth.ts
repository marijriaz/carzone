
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

  // Production authentication URL
  baseURL:
    process.env.BETTER_AUTH_URL ||
    "https://carzone-ochre.vercel.app",

  // Allow local and deployed website origins
  trustedOrigins: [
    "https://carzone-ochre.vercel.app",
    "https://carzone-mc20fsiff-marijriaz.vercel.app",
    "https://carzone-mc20fsiff-marijiaz.vercel.app",
  ],

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },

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
