"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "../../services/api";

export default function ComeceAgoraPage() {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [dados, setDados] = useState({ escritorioNome: "", documento: "", administradorNome: "", administradorEmail: "", administradorSenha: "", plano: "ESSENCIAL" });
  async function cadastrar(e: React.FormEvent) {
    e.preventDefault(); setEnviando(true);
    try { await apiFetch("/saas/cadastro", { method: "POST", body: JSON.stringify(dados) }); toast.success("Escritório criado! Entre com sua conta de administrador."); router.push("/login"); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Erro ao cadastrar escritório."); }
    finally { setEnviando(false); }
  }
  const campo = "rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-[#172E49]";
  return <main className="min-h-screen bg-[#F5F7FA] px-4 py-10"><div className="mx-auto max-w-4xl"><Link href="/" className="font-bold text-[#172E49]">← Trigger Contábil</Link><section className="mt-7 grid overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-[300px_1fr]"><aside className="bg-[#172E49] p-8 text-white"><Building2 size={38}/><h1 className="mt-6 text-3xl font-black">Comece seu teste gratuito</h1><p className="mt-3 text-blue-100">14 dias para conhecer todos os recursos.</p><ul className="mt-8 space-y-3 text-sm">{["Ambiente isolado", "Administrador inicial", "Sem cobrança no teste"].map(x => <li key={x} className="flex gap-2"><CheckCircle2 size={18}/>{x}</li>)}</ul></aside><form onSubmit={cadastrar} className="grid gap-4 p-7 sm:grid-cols-2"><div className="sm:col-span-2"><h2 className="text-2xl font-bold text-[#172E49]">Cadastre seu escritório</h2><p className="text-sm text-gray-500">Você será o primeiro administrador da organização.</p></div><input className={`${campo} sm:col-span-2`} required placeholder="Nome do escritório" value={dados.escritorioNome} onChange={e=>setDados({...dados,escritorioNome:e.target.value})}/><input className={campo} placeholder="CNPJ ou CPF" value={dados.documento} onChange={e=>setDados({...dados,documento:e.target.value})}/><select className={campo} value={dados.plano} onChange={e=>setDados({...dados,plano:e.target.value})}><option value="ESSENCIAL">Essencial — R$ 129,90/mês</option><option value="PROFISSIONAL">Profissional — R$ 249,90/mês</option></select><input className={campo} required placeholder="Seu nome" value={dados.administradorNome} onChange={e=>setDados({...dados,administradorNome:e.target.value})}/><input className={campo} required type="email" placeholder="Seu e-mail" value={dados.administradorEmail} onChange={e=>setDados({...dados,administradorEmail:e.target.value})}/><input className={`${campo} sm:col-span-2`} required type="password" placeholder="Senha forte" title="Mínimo de 8 caracteres, com maiúscula, minúscula, número e caractere especial" value={dados.administradorSenha} onChange={e=>setDados({...dados,administradorSenha:e.target.value})}/><button disabled={enviando} className="rounded-xl bg-[#172E49] px-5 py-4 font-bold text-white sm:col-span-2 disabled:opacity-60">{enviando ? "Criando escritório..." : "Iniciar teste gratuito"}</button></form></section></div></main>;
}
