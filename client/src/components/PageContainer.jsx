const PageContainer = ({ children, className = "", as: Component = "section" }) => (
  <Component className={`mx-auto w-full max-w-7xl p-6 ${className}`.trim()}>{children}</Component>
);

export default PageContainer;
