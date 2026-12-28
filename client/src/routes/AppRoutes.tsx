import { Routes, Route, Navigate, useParams } from "react-router-dom";

import AdminLayout from "@/layout/AdminLayout";
import AuthenticatedPageLayout from "@/layout/AuthenticatedPageLayout";
import Admin from "@/pages/Admin";
import AdminElections from "@/pages/AdminElections";
import AdminOrganizations from "@/pages/AdminOrganizations";
import AdminUsers from "@/pages/AdminUsers";
import ElectionManagerDashboard from "@/pages/ElectionManagerDashboard";
import ElectionTimerSettings from "@/pages/ElectionTimerSettings";
import ForgotPassword from "@/pages/ForgotPassword";
import Help from "@/pages/Help";
import HomePage from "@/pages/HomePage";
import NotFound from "@/pages/NotFound";
import OAuthSuccess from "@/pages/OAuthSuccess";
import Register from "@/pages/Register";
import ResetPassword from "@/pages/ResetPassword";
import Results from "@/pages/Results";
import SignIn from "@/pages/SignIn";
import SignUpStart from "@/pages/SignUpStart";
import UserDashboard from "@/pages/UserDashboard";
import VerifyCode from "@/pages/VerifyCode";
import VotingProcess from "@/pages/VotingProcess";

function ShortLinkRedirect() {
  const { shortLink } = useParams<{ shortLink: string }>();
  return <Navigate to={`/${shortLink}/vote`} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/register" element={<Register />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup-start" element={<SignUpStart />} />
      <Route path="/verify-code" element={<VerifyCode />} />
      <Route path="/oauth-success" element={<OAuthSuccess />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:resetCode" element={<ResetPassword />} />
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/elections" element={<AdminElections />} />
        <Route path="/admin/organizations" element={<AdminOrganizations />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/time" element={<ElectionTimerSettings />} />
      </Route>
      <Route element={<AuthenticatedPageLayout />}>
        <Route path="/results" element={<Results />} />
        <Route path="/:shortLink/results" element={<Results />} />
        <Route
          path="/:shortLink/statistics"
          element={<Results view="statistics" />}
        />
      </Route>
      <Route path="/dashboard" element={<UserDashboard />} />
      <Route
        path="/election-manager-dashboard"
        element={<ElectionManagerDashboard />}
      />
      <Route path="/vote" element={<VotingProcess />} />
      <Route path="/:shortLink/vote" element={<VotingProcess />} />
      <Route path="/:shortLink" element={<ShortLinkRedirect />} />
      <Route path="/help" element={<Help />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
