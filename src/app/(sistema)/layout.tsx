import { exigirUsuario } from "@/lib/auth";
import {
  BarraInferior,
  BarraLateral,
  CabecalhoMovel,
} from "@/components/Navegacao";

// Toda página do sistema depende do cookie de sessão: nada pode ser estático.
export const dynamic = "force-dynamic";

export default async function LayoutSistema({
  children,
}: {
  children: React.ReactNode;
}) {
  const usuario = await exigirUsuario();

  return (
    <div className="fundo-sistema flex min-h-dvh">
      <BarraLateral usuario={usuario} />
      <div className="flex min-w-0 flex-1 flex-col">
        <CabecalhoMovel usuario={usuario} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-14">
          {children}
        </main>
        <BarraInferior usuario={usuario} />
      </div>
    </div>
  );
}
