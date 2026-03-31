const Card = ({ children, className = "", as: Component = "div", ...props }) => (
  <Component
    className={`rounded-xl border border-gray-200 bg-white p-4 shadow-sm ${className}`.trim()}
    {...props}
  >
    {children}
  </Component>
);

export default Card;
