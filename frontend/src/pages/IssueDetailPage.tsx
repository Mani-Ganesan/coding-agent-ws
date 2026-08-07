import { useParams } from 'react-router-dom';
import IssueDetail from '../components/IssueDetail';

/** Issue detail page — reads :id from the URL and renders the full detail view. */
export default function IssueDetailPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return <div className="state-msg state-msg--error">Missing issue ID in URL.</div>;
  }

  return <IssueDetail issueId={id} />;
}
