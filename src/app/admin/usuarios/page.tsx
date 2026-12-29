import Link from "next/link";
import { exigirAdmin } from "@/lib/sessao";
import { listarUsuarios } from "@/lib/usuarios";
import { comoUsuario } from "@/lib/db";

export const instant = false;

export default async function UsuariosPage() {
    const email = await exigirAdmin();

    const usuarios = await comoUsuario(email, listarUsuarios);

    return (
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-16">
            <Link
                href="/"
                className="w-fit text-sm underline underline-offset-4 hover:text-zinc-600 dark:hover:text-zinc-300"
            >
                Voltar ao início
            </Link>

            <h1 className="text-3xl font-semibold tracking-tight">Usuários</h1>

            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                        <tr>
                            <th scope="col" className="px-4 py-3 font-medium">Nome</th>
                            <th scope="col" className="px-4 py-3 font-medium">E-mail</th>
                            <th scope="col" className="px-4 py-3 font-medium">Cargo</th>
                            <th scope="col" className="px-4 py-3 font-medium">Nível</th>
                        </tr>
                    </thead>
                    <tbody>
                        {usuarios.map((usuario) => (
                            <tr
                                key={usuario.id}
                                className="border-t border-zinc-200 dark:border-zinc-800"
                            >
                                <td className="px-4 py-3 font-medium">
                                    <Link
                                        href={`/admin/usuarios/${usuario.id}`}
                                        className="underline underline-offset-4 hover:text-zinc-600 dark:hover:text-zinc-300"
                                    >
                                        {usuario.nome}
                                    </Link>
                                </td>
                                <td className="px-4 py-3">{usuario.email}</td>
                                <td className="px-4 py-3">{usuario.cargo}</td>
                                <td className="px-4 py-3">{usuario.acesso_nivel}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </main>
    );
}