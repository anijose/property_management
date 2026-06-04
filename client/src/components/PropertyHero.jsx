import { property } from '../data/financials';

export default function PropertyHero() {
  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden">
      <img
        src={property.image}
        alt={property.address}
        className="w-full h-80 object-cover"
      />
      <div className="p-4 text-center">
        <a
          href={property.domainUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-lg font-semibold text-blue-600 hover:text-blue-800 hover:underline transition-colors"
        >
          {property.address}
        </a>
      </div>
    </div>
  );
}
