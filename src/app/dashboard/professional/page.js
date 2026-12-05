import { ROUTES } from "@/lib/routes";
import { redirect } from "next/navigation";


export default function ProfessionalPage(){
    redirect(ROUTES.professional.overview);
}