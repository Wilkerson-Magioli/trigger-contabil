"use client";

import { LoaderCircle } from "lucide-react";

export function AuthLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] px-6">
      <section className="w-full max-w-[420px] rounded-3xl border border-gray-100 bg-white p-10 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <div className="mb-8">
            <h1 className="text-5xl font-bold leading-none text-[#172E49]">
              Trigger.
            </h1>

            <p className="mt-2 text-sm font-semibold text-[#172E49]">
              Contábil
            </p>
          </div>

          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#172E49]/10">
            <LoaderCircle
              size={34}
              className="animate-spin text-[#172E49]"
            />
          </div>

          <h2 className="text-xl font-bold text-[#172E49]">
            Validando sessão
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-gray-500">
            Aguarde enquanto verificamos suas permissões
            e carregamos o sistema.
          </p>

          <div className="mt-8 h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-[#172E49]" />
          </div>
        </div>
      </section>
    </main>
  );
}