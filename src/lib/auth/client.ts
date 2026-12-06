
"use client";

import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

import {
  ac,
  adminRole,
  managerRole,
  customerRole,
} from "@/lib/permission";

export const authClient = createAuthClient({
  plugins: [
    adminClient({
      ac,
      roles: {
        admin: adminRole,
        manager: managerRole,
        customer: customerRole,
      },
    }),
  ],
});
