import { useState } from "react";
import { ElectionManagerDashboardLayout } from "features/election-manager-dashboard/components/ElectionManagerDashboard/ElectionManagerDashboardLayout";
import { WelcomeSection } from "features/election-manager-dashboard/components/ElectionManagerDashboard/WelcomeSection";
import { OrganizationList } from "features/election-manager-dashboard/components/Organizations/OrganizationList";
import OrgDetailsAndElectionListWrapper from "features/election-manager-dashboard/components/Wrapper/OrgDetailsAndElectionListWrapper";
import { ElectionDetail } from "features/election-manager-dashboard/components/Elections/ElectionDetail";
import type { Organization } from "features/election-manager-dashboard/types/organization.type";
import type { Election } from "features/election-manager-dashboard/types/election.type";

type View = "organizations" | "elections" | "election-detail";

const ElectionManagerDashboard = () => {
  const [selectedOrganization, setSelectedOrganization] =
    useState<Organization | null>(null);
  const [selectedElection, setSelectedElection] = useState<Election | null>(
    null,
  );
  const [currentView, setCurrentView] = useState<View>("organizations");

  const handleSelectOrganization = (org: Organization) => {
    setSelectedOrganization(org);
    setCurrentView("elections");
  };

  const handleSelectElection = (election: Election) => {
    setSelectedElection(election);
    setCurrentView("election-detail");
  };

  const handleBackToElections = () => {
    setSelectedElection(null);
    setCurrentView("elections");
  };

  return (
    <ElectionManagerDashboardLayout>
      <WelcomeSection />

      {currentView === "organizations" && (
        <OrganizationList onSelectOrganization={handleSelectOrganization} />
      )}

      {currentView === "elections" && selectedOrganization && (
        <OrgDetailsAndElectionListWrapper
          selectedOrganization={selectedOrganization}
          handleSelectElection={handleSelectElection}
        />
      )}

      {currentView === "election-detail" && selectedElection && (
        <ElectionDetail
          election={selectedElection}
          onBack={handleBackToElections}
        />
      )}
    </ElectionManagerDashboardLayout>
  );
};

export default ElectionManagerDashboard;
