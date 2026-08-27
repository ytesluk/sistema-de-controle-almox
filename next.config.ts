import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // better-sqlite3 é um módulo nativo: precisa ficar fora do bundle do servidor.
  serverExternalPackages: ["better-sqlite3"],
  experimental: {
    // Fotos de documento chegam por Server Action; o padrão (1 MB) é baixo demais.
    serverActions: { bodySizeLimit: "30mb" },
  },
};

export default nextConfig;
