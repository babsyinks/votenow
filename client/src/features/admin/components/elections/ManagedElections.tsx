import { ElectionSettingsDialog } from "features/election-manager-dashboard/components/Dialogs/ElectionSettingsDialog";
import { ElectionStatusBadge } from "features/election-manager-dashboard/components/Elections/ElectionStatusBadge";
import { warnAboutElection } from "features/election-manager-dashboard/helpers/deletionWarnings";
import { DISPLAY_STATUSES } from "features/election-manager-dashboard/helpers/toElections";
import { Settings } from "lucide-react";

import DeleteAllElections from "./DeleteAllElections";
import KeyChannelSettings from "./KeyChannelSettings";
import { useManagedElections } from "../../hooks/useManagedElections";
import ManagedList from "../managed/ManagedList";
import ManagedRow from "../managed/ManagedRow";
import adminStyles from "../users/AdminUsers.module.css";

/** Lists elections to pick from or search, changes them, and deletes one or all of them. */
export default function ManagedElections() {
  const { list, error, name, isSaving, isSearching, search, ...actions } =
    useManagedElections();

  return (
    <>
      <ManagedList
        items="elections"
        searchLabel="Election name"
        name={name}
        total={list?.total}
        errorMessage={error?.message}
        isSearching={isSearching}
        onSearch={search}
      >
        {list?.elections.map((election) => (
          <ManagedRow
            key={election.electionId}
            name={election.name}
            details={election.organizationName}
            badge={
              <ElectionStatusBadge status={DISPLAY_STATUSES[election.status]} />
            }
            kind="election"
            warning={warnAboutElection({
              name: election.name,
              isLive: election.status === "active_election_live",
            })}
            isSaving={isSaving}
            onRename={(newName) => actions.renameElection(election, newName)}
            renameError={actions.renameError}
            onDelete={() => actions.deleteElection(election)}
          >
            <ElectionSettingsDialog
              trigger={
                <button
                  type="button"
                  className={adminStyles.secondary}
                  disabled={isSaving}
                  aria-label={`Settings for ${election.name}`}
                >
                  <Settings size={18} aria-hidden="true" />
                  Settings
                </button>
              }
              electionName={election.name}
              settings={{ showLiveResults: election.showLiveResults }}
              onSave={(settings) =>
                actions.saveElectionSettings(election, settings)
              }
            >
              {election.signInMethod === "voter_key" && (
                <KeyChannelSettings
                  electionId={election.electionId}
                  keyChannels={election.keyChannels}
                  onSave={(keyChannels) =>
                    actions.saveKeyChannels(election, keyChannels)
                  }
                />
              )}
            </ElectionSettingsDialog>
          </ManagedRow>
        ))}
      </ManagedList>
      <DeleteAllElections
        isDeleting={isSaving}
        onDeleteAll={actions.deleteAllElections}
      />
    </>
  );
}
