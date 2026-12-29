import { Code } from "../code";
import { Contestants } from "../contestants";
import { Election } from "../election";
import { ElectionVoter } from "../electionVoter";
import { KeyVoter } from "../keyVoter";
import { KeyVoterEvent } from "../keyVoterEvent";
import { Organization } from "../organization";
import { Timer } from "../timer";
import { User } from "../user";
import { UserOrganization } from "../userOrganization";
import { Votes } from "../votes";

export interface Models {
  User: typeof User;
  Organization: typeof Organization;
  UserOrganization: typeof UserOrganization;
  Election: typeof Election;
  ElectionVoter: typeof ElectionVoter;
  KeyVoter: typeof KeyVoter;
  KeyVoterEvent: typeof KeyVoterEvent;
  Contestants: typeof Contestants;
  Timer: typeof Timer;
  Votes: typeof Votes;
  Code: typeof Code;
}
