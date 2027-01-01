import BrandLogo from "components/ui/BrandLogo";
import Button from "components/ui/Button";
import {
  LayoutDashboard,
  LockKeyhole,
  Mail,
  UserRoundPlus,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import styles from "./ElectionNotAuthorized.module.css";
import SwitchAccountButton from "./SwitchAccountButton";

interface ElectionNotAuthorizedProps {
  /** The election's name, or nothing if this page was opened directly. */
  name?: string;
  /** The voting or results page that they came from, to go back to with another account. */
  electionPath?: string;
}

/** Tells people that they may not open an election, and what they can do about it. */
export default function ElectionNotAuthorized({
  name,
  electionPath,
}: ElectionNotAuthorizedProps) {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <BrandLogo onLight />
      </header>
      <main className={styles.card}>
        <span className={styles.icon}>
          <LockKeyhole size={36} aria-hidden="true" />
        </span>
        <h1 className={styles.title}>
          You are not authorized to access this election
        </h1>
        <p className={styles.message}>
          {name ? <strong>{name}</strong> : "This election"} is only open to the
          people on its voter list, and your account is not on it.
        </p>

        <section className={styles.help} aria-labelledby="not-authorized-help">
          <h2 id="not-authorized-help" className={styles.helpTitle}>
            Should you have access?
          </h2>
          <ul className={styles.tips}>
            <li>
              <Mail size={20} aria-hidden="true" />
              <span>
                Check that you signed in with the email address that the
                election&apos;s organizers have for you.
              </span>
            </li>
            <li>
              <UserRoundPlus size={20} aria-hidden="true" />
              <span>
                If you did, ask the organizers to add it to the voter list, then
                open the election&apos;s link again.
              </span>
            </li>
          </ul>
        </section>

        <div className={styles.actions}>
          <Button
            className="primary-btn"
            onClick={() => navigate("/dashboard")}
          >
            <LayoutDashboard aria-hidden="true" />
            Go to your dashboard
          </Button>
          <SwitchAccountButton returnTo={electionPath} />
        </div>
      </main>
      <p className={styles.footer}>
        Need assistance? <Link to="/help">Visit our Help Center</Link>
      </p>
    </div>
  );
}
