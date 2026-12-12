import React from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import ChangePasswordForm from "@/components/auth/ChangePasswordForm";

// Reachable from the sign-in screen's forgot-password flow and from the profile.
// The route sits behind sign-in, so the form always has an account to update.
export default function ChangePassword() {
  return (
    <AuthLayout
      icon={Lock}
      title="Change password"
      subtitle="Enter your current password, then choose a new one."
      footer={
        <Link to="/me" className="text-primary font-medium hover:underline">
          Back to my profile
        </Link>
      }
    >
      <ChangePasswordForm />
      <p className="text-center text-xs text-muted-foreground mt-5">
        Forgot your current password?{" "}
        <Link to="/forgot-password" className="text-primary hover:underline">
          Reset it by email
        </Link>
        .
      </p>
    </AuthLayout>
  );
}