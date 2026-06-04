import { Link } from 'react-router-dom';

export default function BackLink() {
  return (
    <Link to="/" className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6 font-medium">
      ← Back to Dashboard
    </Link>
  );
}
