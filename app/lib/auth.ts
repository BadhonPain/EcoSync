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
const resendApiKey = process.env.RESEND_API_KEY?.trim();
const emailFrom = process.env.EMAIL_FROM?.trim() || "EcoSync <onboarding@resend.dev>";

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
    sendResetPassword: async ({ user, url }) => {
      if (!resendApiKey) {
        // Never log the reset URL: it contains a sensitive token.
        console.warn(
          "[auth] RESEND_API_KEY is not configured. Reset email not sent."
        );
        throw new Error("Email service is not configured.");
      }

      const appName = "EcoSync";
      const recipientName = user.name || "there";

      // Escape dynamic values before inserting them into HTML.
      const escapeHtml = (value: string) =>
        value.replace(/[&<>"']/g, (char) => {
          const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          };
          return entities[char];
        });

      const safeName = escapeHtml(recipientName);
      const safeEmail = escapeHtml(user.email);
      const resetUrl = escapeHtml(String(url));

      const subject = "Reset your EcoSync password";

      const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
</head>

<body style="
  margin:0;
  padding:0;
  background-color:#f3f8f4;
  font-family:Arial,Helvetica,sans-serif;
  color:#17311f;
">

  <!-- Hidden preview text -->
  <div style="
    display:none;
    max-height:0;
    overflow:hidden;
    opacity:0;
  ">
    Reset your EcoSync password securely.
  </div>

  <table
    role="presentation"
    width="100%"
    cellspacing="0"
    cellpadding="0"
    border="0"
    style="background:#f3f8f4;padding:40px 12px;"
  >
    <tr>
      <td align="center">

        <table
          role="presentation"
          width="100%"
          cellspacing="0"
          cellpadding="0"
          border="0"
          style="
            max-width:560px;
            background:#ffffff;
            border:1px solid #e0ebe2;
            border-radius:16px;
            overflow:hidden;
          "
        >

          <!-- Brand header -->
          <tr>
            <td style="
              background:#166534;
              padding:30px 32px;
              text-align:center;
            ">

              <div style="
                display:inline-block;
                background:#ffffff;
                color:#166534;
                padding:9px 14px;
                border-radius:10px;
                font-size:18px;
                font-weight:bold;
              ">
                EcoSync
              </div>

              <h1 style="
                margin:22px 0 8px;
                color:#ffffff;
                font-size:27px;
                line-height:1.3;
              ">
                Reset your password
              </h1>

              <p style="
                margin:0;
                color:#dcfce7;
                font-size:14px;
                line-height:1.6;
              ">
                Let's get you back to your account.
              </p>

            </td>
          </tr>

          <!-- Email body -->
          <tr>
            <td style="padding:32px;">

              <h2 style="
                margin:0 0 18px;
                font-size:21px;
                color:#17311f;
              ">
                Hello, ${safeName}! 👋
              </h2>

              <p style="
                margin:0 0 16px;
                font-size:15px;
                line-height:1.8;
                color:#52665a;
              ">
                We received a request to reset the password
                associated with your EcoSync account:
              </p>

              <p style="
                margin:0 0 24px;
                font-size:14px;
                color:#166534;
                font-weight:bold;
                word-break:break-word;
              ">
                ${safeEmail}
              </p>

              <p style="
                margin:0 0 24px;
                font-size:15px;
                line-height:1.7;
                color:#52665a;
              ">
                Click the button below to securely create
                a new password for your account.
              </p>

              <!-- Reset button -->
              <table
                role="presentation"
                cellspacing="0"
                cellpadding="0"
                border="0"
                style="margin:0 auto 28px;"
              >
                <tr>
                  <td
                    align="center"
                    bgcolor="#166534"
                    style="border-radius:10px;"
                  >
                    <a
                      href="${resetUrl}"
                      target="_blank"
                      style="
                        display:inline-block;
                        padding:15px 32px;
                        color:#ffffff;
                        text-decoration:none;
                        font-size:15px;
                        font-weight:bold;
                        border-radius:10px;
                      "
                    >
                      Reset My Password &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Security notice -->
              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
                style="
                  background:#f0fdf4;
                  border:1px solid #dcfce7;
                  border-radius:10px;
                "
              >
                <tr>
                  <td style="padding:18px;">

                    <p style="
                      margin:0 0 8px;
                      color:#166534;
                      font-size:14px;
                      font-weight:bold;
                    ">
                      🛡️ Security reminder
                    </p>

                    <p style="
                      margin:0;
                      color:#52665a;
                      font-size:13px;
                      line-height:1.7;
                    ">
                      If you didn't request a password reset,
                      you can safely ignore this email.
                      Never share your reset link with anyone.
                    </p>

                  </td>
                </tr>
              </table>

              <!-- Fallback URL -->
              <p style="
                margin:28px 0 8px;
                color:#647568;
                font-size:13px;
                line-height:1.6;
              ">
                Having trouble with the button?
                Copy and paste this link into your browser:
              </p>

              <p style="
                margin:0;
                font-size:12px;
                line-height:1.7;
                word-break:break-all;
              ">
                <a
                  href="${resetUrl}"
                  style="color:#15803d;"
                >
                  ${resetUrl}
                </a>
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="
              padding:22px 28px;
              background:#f8faf8;
              border-top:1px solid #e5eee7;
              text-align:center;
            ">

              <p style="
                margin:0 0 8px;
                color:#166534;
                font-size:15px;
                font-weight:bold;
              ">
                EcoSync
              </p>

              <p style="
                margin:0;
                color:#849187;
                font-size:12px;
                line-height:1.7;
              ">
                This is an automated security email.
                Please do not reply to this message.
              </p>

              <p style="
                margin:12px 0 0;
                color:#9ca99f;
                font-size:11px;
              ">
                &copy; 2026 EcoSync. All rights reserved.
              </p>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

      const plainText = `
${appName} - Reset your password

Hello, ${recipientName}!

We received a request to reset the password
associated with your EcoSync account (${user.email}).

Use the following link to reset your password:

${String(url)}

If you didn't request this password reset,
you can safely ignore this email.

Never share your reset link with anyone.

EcoSync
`;

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",

        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          from: emailFrom,
          to: user.email,
          subject,
          html,
          text: plainText,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text().catch(() => "");

        // Avoid logging credentials or the reset URL.
        console.error(
          "[auth] Failed to send password reset email:",
          response.status,
          errorBody
        );

        throw new Error("Failed to send password reset email.");
      }

      const result = await response.json();

      console.info("[auth] Password reset email accepted by Resend.", {
        emailId: result.id,
      });
    },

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
