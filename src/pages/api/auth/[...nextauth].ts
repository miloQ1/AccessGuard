import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import https from "https";

const pendingAppTokens = new Map<string, string>();

if (process.env.NODE_ENV === "development") {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/",
  },
  cookies: {
    sessionToken: {
      name: process.env.NEXTAUTH_URL?.startsWith("https")
        ? "__Secure-next-auth.session-token"
        : "next-auth.session-token",
      options: {
        httpOnly: true,
        secure: process.env.NEXTAUTH_URL?.startsWith("https") ?? false,
        sameSite: "lax",
        path: "/",
      },
    },
  },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return false;

      try {
        const url = `${process.env.API_BASE_URL}/api/auth/google`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ google_token: account.id_token }),
        });

        const data = await res.json();

        if (res.ok) {
          const appToken = data.Token ?? data.token;
          if (appToken && profile?.email) {
            pendingAppTokens.set(profile.email, appToken);
          }
        }
      } catch {
        // Backend no disponible — se permite acceso en modo demo
      }

      return true;
    },

    async jwt({ token, account, profile }) {
      if (account && profile?.email) {
        const appToken = pendingAppTokens.get(profile.email);
        if (appToken) {
          token.appToken = appToken;
          const payload = JSON.parse(
            Buffer.from(appToken.split(".")[1], "base64").toString()
          );
          token.role = payload.role;
          pendingAppTokens.delete(profile.email);
        } else {
          token.role = "Admin";
        }
      }
      return token;
    },

    async session({ session, token }) {
  if (session.user) {
    session.user.id = token.sub ?? "";
    session.user.appToken = token.appToken;
    session.user.role = token.role; // ← agrega esto
  }
  return session;
},

    async redirect({ url, baseUrl }) {
      const finalBaseUrl = process.env.NEXTAUTH_URL || baseUrl;
      if (url.startsWith(finalBaseUrl) || url.startsWith(baseUrl)) return url;
      return finalBaseUrl + "/invite";
    },
  },
  useSecureCookies: process.env.NEXTAUTH_URL?.startsWith("https") ?? false,
};

export default NextAuth(authOptions);