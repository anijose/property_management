import { Link } from 'react-router-dom';

export default function MetricCard({ title, to, children }) {
  return (
    <Link
      to={to}
      className="block bg-white rounded-2xl shadow-md p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group"
    >
      <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
        {title}
      </h2>
      <div className="text-gray-800 group-hover:text-blue-700 transition-colors">
        {children}
      </div>
      <div className="mt-3 text-blue-500 text-sm font-medium group-hover:text-blue-700">
        View details →
      </div>
    </Link>
  );
}
