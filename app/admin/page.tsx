import { requireAdmin } from "@/lib/auth";
import { dbConnect } from "@/lib/mongoose";
import Booking from "@/models/Booking";
import User from "@/models/User";
import { redirect } from "next/navigation";

