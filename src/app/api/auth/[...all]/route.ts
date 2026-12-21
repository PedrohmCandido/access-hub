import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Esta rota "pega tudo" que começa com /api/auth/ (login, callback do Google,
// sessão, logout...) e entrega para a Better Auth resolver.
export const { GET, POST } = toNextJsHandler(auth);
