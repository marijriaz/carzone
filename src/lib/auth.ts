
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

  // Automatically recognize approved Vercel deployment URLs.
  baseURL: {
    allowedHosts: [
      "carzone-ochre.vercel.app",
      "carzone-*-marijiaz.vercel.app",
      "localhost:3000",
      "localhost:3001",
    ],
    protocol:
      process.env.NODE_ENV === "development" ? "http" : "https",
    fallback: "https://carzone-ochre.vercel.app",
  },

  // Local development origins.
  // Allowed Vercel hosts are also trusted through allowedHosts.
  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:3001",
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
