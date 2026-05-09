type Props = {
  label: string;
  value: string | number;
  color?: string;
};

export function StatCard({ label, value, color = "text-black" }: Props) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <strong className={`mt-2 block text-3xl ${color}`}>{value}</strong>
    </div>
  );
}