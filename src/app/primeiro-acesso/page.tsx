import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { bancoVazio } from "@/lib/db";
import { Brasao } from "@/components/Marca";
import { Aviso } from "@/components/Aviso";
import { FormPrimeiroAcesso } from "@/components/FormPrimeiroAcesso";

export const metadata: Metadata = { title: "Primeiro acesso" };
export const dynamic = "force-dynamic";

export default async function PaginaPrimeiroAcesso() {
  // A tela só existe enquanto o banco não tem nenhum usuário. Depois disso
  // qualquer visita cai no login, e novas contas só saem pelo painel do admin.
  if (!bancoVazio()) redirect("/login");

  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-12">
      <div className="w-full max-w-lg">
        <Brasao className="h-12 w-auto" />

        <h1 className="mt-6 text-2xl font-bold tracking-tight">
          Configuração inicial do sistema
        </h1>
        <p className="mt-1.5 mb-6 text-sm leading-relaxed text-muted">
          Esta tela aparece uma única vez. Crie aqui a conta de administrador da
          seção — é ela que vai cadastrar o acesso dos demais militares.
        </p>

        <div className="mb-6">
          <Aviso tom="info">
            Guarde bem esta senha. Se ela for perdida, só é possível recuperar o
            acesso direto no arquivo do banco de dados.
          </Aviso>
        </div>

        <div className="cartao p-6">
          <FormPrimeiroAcesso />
        </div>
      </div>
    </main>
  );
}
