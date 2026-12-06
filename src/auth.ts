import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS || "atelier@jaifafashion.com")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}

const providers: NextAuthConfig["providers"] = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

if (process.env.ENABLE_DEMO_AUTH !== "false") {
  providers.push(
    Credentials({
      id: "credentials",
      name: "Atelier Account",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        name: { label: "Full Name", type: "text" },
      },
      async authorize(credentials) {
        const email = typeof credentials?.email === "string" ? credentials.email.trim().toLowerCase() : "";
        const password = typeof credentials?.password === "string" ? credentials.password : "";
        const name = typeof credentials?.name === "string" ? credentials.name.trim() : "";

        if (!email || !password) return null;

        const db = await connectDB();
        if (db) {
          let user = await User.findOne({ email });
          if (!user) {
            // Allow seamless client account creation in demo/dev mode
            const passwordHash = await bcrypt.hash(password, 10);
            user = await User.create({
              name: name || email.split("@")[0],
              email,
              passwordHash,
              role: isAdminEmail(email) ? "admin" : "customer",
              provider: "credentials",
              wishlist: [],
              addresses: [],
            });
          } else if (user.passwordHash) {
            const valid = await bcrypt.compare(password, user.passwordHash);
            if (!valid) return null;
          }
          return {
            id: String(user._id),
            name: user.name,
            email: user.email,
            image: user.image,
            role: user.role,
          };
        }

        // Stateless fallback when MONGODB_URI is not configured yet
        const role = isAdminEmail(email) ? "admin" : "customer";
        if (role === "admin" && password !== (process.env.ADMIN_DEMO_PASSWORD || "JaifaAtelier2026!")) {
          return null;
        }
        return {
          id: `demo-${email}`,
          name: name || (role === "admin" ? "JAIFA Atelier Director" : "JAIFA Client"),
          email,
          role,
        };
      },
    })
  );
}

export const authConfig: NextAuthConfig = {
  secret:
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "jaifa-dev-atelier-fallback-secret-replace-in-prod",
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth/signin",
  },
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const db = await connectDB();
        if (db) {
          const email = user.email.toLowerCase();
          const existing = await User.findOne({ email });
          if (!existing) {
            await User.create({
              name: user.name || "JAIFA Guest",
              email,
              image: user.image || undefined,
              role: isAdminEmail(email) ? "admin" : "customer",
              provider: "google",
              wishlist: [],
              addresses: [],
            });
          } else {
            if (user.image && existing.image !== user.image) {
              existing.image = user.image;
            }
            if (isAdminEmail(email) && existing.role !== "admin") {
              existing.role = "admin";
            }
            await existing.save();
          }
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || (isAdminEmail(user.email) ? "admin" : "customer");
      }
      if (token.email && !token.role) {
        token.role = isAdminEmail(token.email) ? "admin" : "customer";
      }
      if (token.email) {
        const db = await connectDB();
        if (db) {
          const dbUser = await User.findOne({ email: token.email.toLowerCase() }).select("_id role");
          if (dbUser) {
            token.id = String(dbUser._id);
            token.role = dbUser.role;
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id || token.sub || "");
        session.user.role = (token.role as "customer" | "admin") || "customer";
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
export const hasGoogleOAuth = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);
