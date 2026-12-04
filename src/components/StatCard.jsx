export default function StatCard({ title, value, icon: Icon }) {
  return <div className="ledger-stat">
    <div><Icon size={17}/><span>{title}</span></div>
    <strong>{value}</strong>
  </div>;
}
