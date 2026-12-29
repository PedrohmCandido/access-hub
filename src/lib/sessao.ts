import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ehAdmin } from "./permissoes";
import { comoUsuario } from "@/lib/db";

export async function exigirAdmin() {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        redirect("/login");
    }

    const { email } = session.user;

    if (!(await comoUsuario(email, (db) => ehAdmin(email, db)))) {
        notFound();
    }

    return email;
}
