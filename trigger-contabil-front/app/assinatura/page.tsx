"use client";
import { useEffect, useState } from "react";
import { CalendarDays, CreditCard, Users } from "lucide-react";
import { toast } from "sonner";
import { AuthLoading } from "../../components/AuthLoading";
import { Header } from "../../components/Header";
import { Sidebar } from "../../components/Sidebar";
import { useAuth } from "../../hooks/useAuth";
import { apiFetch } from "../../services/api";

type Assinatura = { nome:string; plano:string; status:string; testeAte?:string; limiteUsuarios:number; limiteClientes:number; assinatura?:{valorMensal:string; status:string; fimTeste?:string}; faturas:Array<{id:number;descricao:string;valor:string;status:string;vencimento:string}> };
export default function AssinaturaPage(){
  const {carregandoAuth}=useAuth({perfilPermitido:"FUNCIONARIO",permissao:"USUARIOS"}); const [dados,setDados]=useState<Assinatura|null>(null);
  useEffect(()=>{if(!carregandoAuth) apiFetch("/saas/minha-assinatura").then(setDados).catch(()=>toast.error("Erro ao carregar assinatura."));},[carregandoAuth]);
  if(carregandoAuth||!dados)return <AuthLoading/>;
  const data=(v?:string)=>v?new Intl.DateTimeFormat("pt-BR").format(new Date(v)):"—";
  return <div className="min-h-screen bg-[#F5F7FA]"><Sidebar/><main className="min-h-screen px-4 pb-8 pt-24 lg:ml-[260px] lg:p-10"><Header title="Plano e assinatura" subtitle="Acompanhe o contrato comercial do seu escritório"/><section className="grid gap-4 md:grid-cols-3"><Card icon={<CreditCard/>} titulo="Plano" valor={dados.plano}/><Card icon={<CalendarDays/>} titulo="Status" valor={dados.assinatura?.status||dados.status}/><Card icon={<Users/>} titulo="Limites" valor={`${dados.limiteUsuarios} usuários · ${dados.limiteClientes} clientes`}/></section><section className="mt-6 rounded-3xl bg-white p-6 shadow-sm"><h2 className="text-xl font-bold text-[#172E49]">Resumo comercial</h2><div className="mt-5 grid gap-4 text-sm sm:grid-cols-3"><p><span className="block text-gray-500">Mensalidade</span><b>R$ {Number(dados.assinatura?.valorMensal||0).toFixed(2).replace(".",",")}</b></p><p><span className="block text-gray-500">Fim do teste</span><b>{data(dados.assinatura?.fimTeste||dados.testeAte)}</b></p><p><span className="block text-gray-500">Organização</span><b>{dados.nome}</b></p></div><p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">A cobrança automática será conectada ao gateway de pagamento escolhido antes do lançamento comercial.</p></section><section className="mt-6 rounded-3xl bg-white p-6 shadow-sm"><h2 className="text-xl font-bold text-[#172E49]">Faturas</h2><div className="mt-4 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="bg-gray-50"><th className="p-4">Descrição</th><th className="p-4">Valor</th><th className="p-4">Vencimento</th><th className="p-4">Status</th></tr></thead><tbody>{dados.faturas.length?dados.faturas.map(f=><tr key={f.id} className="border-t"><td className="p-4">{f.descricao}</td><td className="p-4">R$ {Number(f.valor).toFixed(2).replace(".",",")}</td><td className="p-4">{data(f.vencimento)}</td><td className="p-4 font-bold">{f.status}</td></tr>):<tr><td colSpan={4} className="p-8 text-center text-gray-500">Nenhuma fatura gerada durante o teste gratuito.</td></tr>}</tbody></table></div></section></main></div>;
}
function Card({icon,titulo,valor}:{icon:React.ReactNode;titulo:string;valor:string}){return <article className="rounded-2xl bg-white p-5 shadow-sm"><div className="text-[#172E49]">{icon}</div><p className="mt-4 text-sm text-gray-500">{titulo}</p><p className="mt-1 text-xl font-black text-[#172E49]">{valor}</p></article>}
