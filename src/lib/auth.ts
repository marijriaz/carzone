
import { betterAuth } from "better-auth";
import { admin as adminPlugin } from "better-auth/plugins";
import { db } from "@/lib/db";

import {
  ac,
  adminRole,
  managerRole,
  customerRole,
} from "@/lib/permission";

export const auth = betterAuth({
  database: db,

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

  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:3001",
    "https://carzone-ochre.vercel.app",
    "https://carzone-*-marijiaz.vercel.app",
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
