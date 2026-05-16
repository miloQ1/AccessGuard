import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      apiError?: string;
      appToken?: string;
      role?: string; 
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    apiError?: string;
    appToken?: string;
    role?: string; 
  }
}