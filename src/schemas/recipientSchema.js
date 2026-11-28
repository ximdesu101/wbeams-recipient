import { z } from "zod";

const psgcNode = (label) =>
    z
        .object({
            code: z.string().min(1, "Invalid selection"),
            name: z.string().min(1, "Invalid selection"),
        })
        .nullable()
        .refine((value) => value !== null, `${label} is required`);

export const addressSchema = z.object({
    region: psgcNode("Region"),
    province: z
        .object({
            code: z.string().min(1, "Invalid selection"),
            name: z.string().min(1, "Invalid selection"),
        })
        .nullable(),
    city_municipality: psgcNode("City / Municipality"),
    barangay: psgcNode("Barangay"),
    street: z
        .string()
        .trim()
        .min(1, "Street is required")
        .max(255, "Street is too long"),
});

export const verifySchema = z.object({
    id_number: z.string().min(1, "User ID is required"),
    first_name: z.string().min(1, "First name is required"),
    last_name: z.string().min(1, "Last name is required"),
});

export const registerSchema = z
    .object({
        id_number: z.string().min(1),
        first_name: z.string().min(1),
        last_name: z.string().min(1),
        contact_number: z.string().min(1, "Contact number is required"),
        email: z.string().min(1, "Email is required").email("Enter a valid email"),
        password: z
            .string()
            .min(9, "Password must be at least 9 characters")
            .regex(/[a-z]/, "Password must include at least one lowercase letter")
            .regex(/[A-Z]/, "Password must include at least one uppercase letter")
            .regex(/[0-9]/, "Password must include at least one number")
            .regex(/[^A-Za-z0-9]/, "Password must include at least one special character"),
        password_confirmation: z.string().min(1, "Please confirm your password"),
    })
    .refine((data) => data.password === data.password_confirmation, {
        message: "Passwords do not match",
        path: ["password_confirmation"],
    });

export const requestAccessSchema = z.object({
    id_number: z.string().min(1),
    first_name: z.string().min(1),
    last_name: z.string().min(1),
    email: z.string().min(1, "Email is required").email("Enter a valid email"),
});
