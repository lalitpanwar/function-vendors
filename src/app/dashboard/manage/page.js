import { ROUTES } from "@/lib/routes";
import { redirect } from "next/navigation";

export default function ManagePage(){
    redirect(ROUTES.manage.overview);
}