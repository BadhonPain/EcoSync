import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { admin, createAccessControl, jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error("MONGODB_URI environment variable is required");
}

const authSecret = process.env.BETTER_AUTH_SECRET;
if (!authSecret) {
  throw new Error("BETTER_AUTH_SECRET environment variable is required");
}

const authUrl = (process.env.BETTER_AUTH_URL || "http://localhost:3000")
  .trim()
  .replace(/\/+$/, "");
const jwtIssuer = process.env.JWT_ISSUER?.trim() || "ecosync-client";
const jwtAudience = process.env.JWT_AUDIENCE?.trim() || "ecosync-api";

const globalForMongo = globalThis as unknown as {
  __ecosyncMongoClient?: MongoClient;
};
const client = globalForMongo.__ecosyncMongoClient ?? new MongoClient(mongoUri);
if (process.env.NODE_ENV !== "production") {
  globalForMongo.__ecosyncMongoClient = client;
}
const db = client.db("ecosync-db");

// Define the three platform roles inside Better Auth's admin plugin access control.
const accessControl = createAccessControl({
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "impersonate-admins",
    "delete",
    "set-password",
    "set-email",
    "set-phone",
    "get",
    "update",
  ],
  session: ["list", "revoke", "delete"],
});

const adminRole = accessControl.newRole({
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "delete",
    "set-password",
    "set-email",
    "set-phone",
    "get",
    "update",
  ],
  session: ["list", "revoke", "delete"],
});
const operatorRole = accessControl.newRole({ user: [], session: [] });
const customerRole = accessControl.newRole({ user: [], session: [] });

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

const phonePattern = /^\+?[0-9\s\-()]{7,20}$/;

export const auth = betterAuth({
  appName: "EcoSync",
  database: mongodbAdapter(db, { client }),
  baseURL: authUrl,
  secret: authSecret,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : undefined,
  user: {
    additionalFields: {
      phoneNumber: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // Public email registration requires a valid phone number.
      if (ctx.path === "/sign-up/email") {
        const body = (ctx.body ?? {}) as Record<string, unknown>;
        const phone =
          typeof body.phoneNumber === "string" ? body.phoneNumber.trim() : "";
        if (!phonePattern.test(phone)) {
          throw new APIError("BAD_REQUEST", {
            message: "Please enter a valid phone number",
            code: "INVALID_PHONE_NUMBER",
          });
        }
        if (typeof body.name !== "string" || body.name.trim().length < 2) {
          throw new APIError("BAD_REQUEST", {
            message: "Full name must be at least 2 characters",
            code: "INVALID_NAME",
          });
        }
      }
    }),
  },
  plugins: [
    admin({
      defaultRole: "customer",
      adminRoles: ["admin"],
      roles: {
        admin: adminRole,
        operator: operatorRole,
        customer: customerRole,
      },
    }),
    jwt({
      jwt: {
        issuer: jwtIssuer,
        audience: jwtAudience,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          role: user.role ?? "customer",
          name: user.name,
          email: user.email,
          phoneNumber: user.phoneNumber ?? null,
          image: user.image ?? null,
        }),
      },
    }),
  ],
});
