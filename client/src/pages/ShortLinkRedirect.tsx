import { Navigate, useParams } from "react-router-dom";

/** Sends people who open an election's short link to its voting page. */
export default function ShortLinkRedirect() {
  const { shortLink } = useParams<{ shortLink: string }>();
  return <Navigate to={`/${shortLink}/vote`} replace />;
}
