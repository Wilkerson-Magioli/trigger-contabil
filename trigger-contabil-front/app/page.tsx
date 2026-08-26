import Link from "next/link";
import { ArrowRight, BarChart3, Building2, Check, FileText, ShieldCheck } from "lucide-react";

const recursos = [
  { Icon: Building2, titulo: "Gestão completa", texto: "Clientes, usuários e rotinas do escritório em uma única plataforma." },
  { Icon: FileText, titulo: "Documentos seguros", texto: "Envio, recebimento e armazenamento persistente com acesso protegido." },
  { Icon: BarChart3, titulo: "Relatórios prontos", texto: "Indicadores financeiros e operacionais exportáveis para Excel." },
];

export default function HomePage() {
  return <main className="min-h-screen bg-[#F5F7FA] text-[#172E49]">
    <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6">
      <div><p className="text-3xl font-black">Trigger.</p><p className="text-xs font-bold">Contábil</p></div>
      <div className="flex gap-3"><Link href="/login" className="rounded-xl px-4 py-3 font-semibold">Entrar</Link><Link href="/comece-agora" className="rounded-xl bg-[#172E49] px-4 py-3 font-semibold text-white">Teste grátis</Link></div>
    </header>
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:py-24">
      <div><span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-bold text-blue-800">Software para escritórios contábeis</span><h1 className="mt-7 text-4xl font-black leading-tight sm:text-6xl">Seu escritório organizado. Seus clientes mais próximos.</h1><p className="mt-6 max-w-2xl text-lg leading-relaxed text-gray-600">Centralize documentos, tarefas, financeiro, comunicados e relatórios em uma plataforma segura, responsiva e feita para crescer.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/comece-agora" className="flex items-center gap-2 rounded-xl bg-[#172E49] px-6 py-4 font-bold text-white">Começar 14 dias grátis <ArrowRight size={18}/></Link><Link href="/login" className="rounded-xl border border-[#172E49] px-6 py-4 font-bold">Já sou cliente</Link></div><p className="mt-4 text-sm text-gray-500">Sem cobrança durante o período de teste.</p></div>
      <div className="rounded-[2rem] bg-[#172E49] p-8 text-white shadow-2xl"><ShieldCheck size={42}/><h2 className="mt-6 text-3xl font-bold">Multi-Tenant de verdade</h2><p className="mt-3 text-blue-100">Cada escritório possui ambiente, equipe, clientes e arquivos isolados.</p><ul className="mt-8 space-y-4">{["Portal exclusivo para clientes", "Cloudflare R2 para arquivos", "Níveis de acesso por função", "Relatórios com gráficos"].map(item => <li key={item} className="flex gap-3"><Check className="text-emerald-300"/> {item}</li>)}</ul></div>
    </section>
    <section className="mx-auto grid max-w-7xl gap-5 px-5 py-12 md:grid-cols-3">{recursos.map(({Icon,titulo,texto}) => <article key={titulo} className="rounded-3xl bg-white p-7 shadow-sm"><Icon/><h2 className="mt-5 text-xl font-bold">{titulo}</h2><p className="mt-2 text-gray-600">{texto}</p></article>)}</section>
    <section className="mx-auto max-w-5xl px-5 py-16 text-center"><h2 className="text-3xl font-black">Planos para cada fase do escritório</h2><div className="mt-8 grid gap-5 md:grid-cols-2"><div className="rounded-3xl bg-white p-8 shadow-sm"><h3 className="text-2xl font-bold">Essencial</h3><p className="mt-3 text-4xl font-black">R$ 129,90<span className="text-sm font-normal text-gray-500">/mês</span></p><p className="mt-4 text-gray-600">Até 3 usuários e 50 clientes.</p></div><div className="rounded-3xl border-2 border-[#172E49] bg-white p-8 shadow-sm"><h3 className="text-2xl font-bold">Profissional</h3><p className="mt-3 text-4xl font-black">R$ 249,90<span className="text-sm font-normal text-gray-500">/mês</span></p><p className="mt-4 text-gray-600">Até 10 usuários e 300 clientes.</p></div></div><Link href="/comece-agora" className="mt-8 inline-block rounded-xl bg-[#172E49] px-7 py-4 font-bold text-white">Criar meu escritório</Link></section>
  </main>;
}
