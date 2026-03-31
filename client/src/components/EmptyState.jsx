import Card from "./Card.jsx";

const EmptyState = ({ title, description, action }) => (
  <Card className="p-6 text-center">
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      {description ? <p className="text-sm text-gray-600">{description}</p> : null}
      {action ? <div className="pt-2">{action}</div> : null}
    </div>
  </Card>
);

export default EmptyState;
