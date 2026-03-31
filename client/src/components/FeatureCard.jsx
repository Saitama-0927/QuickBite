import Card from "./Card.jsx";

const accentStyles = {
  red: "bg-red-50 text-red-500",
  orange: "bg-amber-50 text-amber-600",
  slate: "bg-gray-100 text-gray-800",
};

const FeatureCard = ({ eyebrow, title, description, stat, accent = "red" }) => (
  <Card as="article" className="p-6 transition duration-200 hover:-translate-y-1">
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-3">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] ${
            accentStyles[accent]
          }`}
        >
          {eyebrow}
        </span>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      </div>

      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${accentStyles[accent]}`}>
        <span className="h-2.5 w-2.5 rounded-full bg-current" />
      </div>
    </div>

    <div className="mt-6 rounded-xl bg-gray-50 px-4 py-3 text-sm font-medium text-gray-800">{stat}</div>
  </Card>
);

export default FeatureCard;
