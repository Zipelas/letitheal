import { requireAdmin } from "@/lib/auth";
import { dbConnect } from "@/lib/mongoose";
import Booking from "@/models/Booking";
import User from "@/models/User";
import { redirect } from "next/navigation";

export default function AdminPage() {
    const access = await requireAdmin();

    if (!access.ok) {
        redirect(access.status === 401 ? '/login' : '/');
    }

    await dbConnect();

    