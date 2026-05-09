type Props = {
  title: string;
  subtitle: string;
};

export function Header({ title, subtitle }: Props) {
  return (
    <div className="mb-20">
      <h1 className="text-3xl font-bold text-black">{title}</h1>
      <p className="text-sm text-gray-700">{subtitle}</p>
    </div>
  );
}