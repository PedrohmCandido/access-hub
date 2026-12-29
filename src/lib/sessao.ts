import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ehAdmin } from "./permissoes";

export async function exigirAdmin() {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        redirect("/login");
    }

    if (!(await ehAdmin(session.user.email))) {
        notFound();
    }
}

