import Card from "./Card.jsx";
import PageContainer from "./PageContainer.jsx";

const benefits = [
  "Track every restaurant order from kitchen to doorstep.",
  "Save delivery details for faster meal checkouts.",
  "Reorder your favorite dishes without searching again.",
];

const AuthShell = ({ eyebrow, title, description, footer, children, onSubmit }) => (
  <PageContainer>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <Card as="form" className="p-6" onSubmit={onSubmit}>
        <div className="space-y-3">
          <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-red-500">
            {eyebrow}
          </span>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">{title}</h1>
            <p className="max-w-2xl text-sm text-gray-600">{description}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4">{children}</div>

        {footer ? (
          <div className="mt-6 border-t border-gray-200 pt-5 text-sm text-gray-600 [&_a]:font-medium [&_a]:text-red-500">
            {footer}
          </div>
        ) : null}
      </Card>

      <aside className="relative overflow-hidden rounded-xl bg-gray-800 p-6 text-white shadow-sm">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,159,67,0.24),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(255,77,79,0.18),transparent_32%)]" />
        <div className="relative z-10">
          <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-white">
            Food delivery account
          </span>
          <div className="mt-5 space-y-2">
            <h2 className="text-2xl font-bold text-white">Built for users who order often.</h2>
            <p className="text-sm text-gray-200">
              Keep your favorite meals, delivery details, and recent orders ready whenever the next craving hits.
            </p>
          </div>

          <div className="mt-6 grid gap-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-gray-300">Why diners come back</p>
              <p className="mt-2 text-2xl font-bold text-white">Favorite dishes, faster checkout, smoother delivery</p>
            </div>

            <div className="grid gap-3">
              {benefits.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4"
                >
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-red-400" />
                  <span className="text-sm text-gray-200">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  </PageContainer>
);

export default AuthShell;
