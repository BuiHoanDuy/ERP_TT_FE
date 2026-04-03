import { Metadata } from "next";
import SignInViewPage from "@/features/auth/sign-in-view-page";

export const metadata: Metadata = {
  title: "Authentication | Sign Up",
  description: "Sign Up page for authentication.",
};

export default async function Page() {
  return <SignInViewPage />;
}
