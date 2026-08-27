import Link from "next/link";
import { Brasao } from "@/components/Marca";

export default function NaoEncontrado() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-5 text-center">
      <Brasao className="h-12 w-auto" />
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Página não encontrada</h1>
        <p className="mt-1.5 text-sm text-muted">
          O documento pode ter sido excluído, ou o endereço está errado.
        </p>
      </div>
      <Link href="/" className="btn btn-principal">
        Voltar ao início
      </Link>
    </main>
  );
}
