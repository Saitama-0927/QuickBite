const StatCard = ({ label, value }) => (
  <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
    <p className="text-sm font-medium uppercase tracking-[0.16em] text-[#64748b]">{label}</p>
    <p className="mt-3 text-3xl font-bold text-[#1e293b]">{value}</p>
  </article>
);

export default StatCard;
