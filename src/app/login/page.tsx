import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { bancoVazio } from "@/lib/db";
import { usuarioAtual } from "@/lib/auth";
import { Brasao, BrasaoEB } from "@/components/Marca";
import { FormLogin } from "@/components/FormLogin";

export const metadata: Metadata = { title: "Entrar" };
export const dynamic = "force-dynamic";

export default async function PaginaLogin() {
  if (bancoVazio()) redirect("/primeiro-acesso");
  if (await usuarioAtual()) redirect("/");

  return (
    <main className="relative min-h-dvh">
      {/*
        Fundo em dois painéis: o do Exército e o do 11 CT. No computador ficam
        lado a lado; no celular, um em cima do outro. O cartão do login é
        centralizado na tela inteira, então cai justamente sobre a divisão
        entre os dois e pega um pedaço de cada brasão.
      */}
      <div
        aria-hidden
        className="fundo-login absolute inset-0 grid grid-rows-2 lg:grid-cols-2 lg:grid-rows-1"
      >
        <div className="painel-eb relative overflow-hidden">
          <BrasaoEB
            className="marca-dagua absolute top-1/2 left-1/2 h-[62%] w-auto max-w-[80%] -translate-x-1/2 -translate-y-1/2 object-contain"
          />
        </div>

        <div className="painel-ct relative overflow-hidden">
          <Brasao
            className="marca-dagua absolute top-1/2 left-1/2 h-[62%] w-auto max-w-[80%] -translate-x-1/2 -translate-y-1/2 object-contain"
          />
        </div>
      </div>

      <Brasao className="absolute top-8 left-8 z-10 h-20 w-auto drop-shadow-md sm:top-10 sm:left-12 sm:h-24" />

      <div className="relative flex min-h-dvh items-center justify-center px-5 py-24">
        {/* Cartão opaco: o texto precisa de base própria porque, no meio da
            tela, ele passa por cima de dois fundos diferentes. */}
        <div className="cartao cartao-vidro w-full max-w-sm p-7 shadow-lg sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight">Acessar o sistema</h2>
          <p className="mt-1.5 mb-7 text-sm text-muted">
            Use o usuário e a senha que o administrador da seção cadastrou.
          </p>

          <FormLogin />

          <p className="mt-8 text-xs leading-relaxed text-muted">
            Esqueceu a senha? Procure o administrador da seção — ele redefine o
            acesso pelo painel de usuários.
          </p>
        </div>
      </div>
    </main>
  );
}
