import { redirect } from "next/navigation";
import { DOCTORALIA_REVIEWS_URL } from "@/config/features";

// Cualquier acceso directo a /resenas redirige al perfil de reseñas en Doctoralia.
export default function Page() {
  redirect(DOCTORALIA_REVIEWS_URL);
}
