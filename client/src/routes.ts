import {
  index,
  layout,
  route,
  type RouteConfig,
} from "@react-router/dev/routes";

export default [
  // Public pages, which are also listed in util/publicPages.ts
  index("pages/HomePage.tsx"),
  route("help", "pages/Help.tsx"),
  route("sitemap.xml", "routes/sitemap.ts"),
  route("robots.txt", "routes/robots.ts"),

  layout("layout/SavedStateLayout.tsx", [
    route("register", "pages/Register.tsx"),
    route("signin", "pages/SignIn.tsx"),
    route("signup-start", "pages/SignUpStart.tsx"),
    route("verify-code", "pages/VerifyCode.tsx"),
    route("oauth-success", "pages/OAuthSuccess.tsx"),
    route("forgot-password", "pages/ForgotPassword.tsx"),
    route("reset-password/:resetCode", "pages/ResetPassword.tsx"),
    layout("layout/AdminLayout.tsx", [
      route("admin", "pages/Admin.tsx"),
      route("admin/elections", "pages/AdminElections.tsx"),
      route("admin/organizations", "pages/AdminOrganizations.tsx"),
      route("admin/users", "pages/AdminUsers.tsx"),
      route("time", "pages/ElectionTimerSettings.tsx"),
    ]),
    layout("layout/VoterLayout.tsx", [
      // A file that is used for two paths needs an id for the second one
      route("results", "pages/Results.tsx"),
      route(":shortLink/results", "pages/Results.tsx", {
        id: "election-results",
      }),
      route(":shortLink/statistics", "pages/ElectionStatistics.tsx"),
      route("contestants", "pages/ContestantsElections.tsx"),
      route(":shortLink/contestants", "layout/ElectionContestantsLayout.tsx", [
        index("pages/ElectionContestants.tsx"),
        route(":contestantId", "pages/ContestantProfile.tsx"),
      ]),
      route("manifestos", "pages/ManifestosElections.tsx"),
      route(
        ":shortLink/manifestos",
        "layout/ElectionContestantsLayout.tsx",
        { id: "election-manifestos" },
        [
          index("pages/ElectionManifestos.tsx"),
          route(":contestantId", "pages/ContestantManifesto.tsx"),
        ],
      ),
    ]),
    route("dashboard", "pages/UserDashboard.tsx"),
    route("election-manager-dashboard", "pages/ElectionManagerDashboard.tsx"),
    route("vote", "pages/VotingProcess.tsx"),
    route(":shortLink/vote", "pages/VotingProcess.tsx", {
      id: "election-voting",
    }),
    route("not-authorized", "pages/NotAuthorized.tsx"),
    route(":shortLink", "pages/ShortLinkRedirect.tsx"),
    route("*", "pages/NotFound.tsx"),
  ]),
] satisfies RouteConfig;
