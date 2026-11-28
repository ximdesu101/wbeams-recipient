import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import {
    BadgeCheck,
    CalendarDays,
    Camera,
    GraduationCap,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    Trash2,
    UserRound,
} from "lucide-react";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSeparator,
    InputOTPSlot,
} from "@/components/ui/input-otp";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { RecipientMe } from "@/services/authService";
import {
    sendPhoneVerificationCode,
    updateRecipientProfile,
    verifyPhoneVerificationCode,
} from "@/services/profileService";
import { recipientProfileSchema } from "@/schemas/profileSchema";
import { zodFieldValidator } from "@/lib/validators";
import { formatAddress } from "@/lib/psgc";
import useDocumentTitle from "@/hooks/useDocumentTitle";

const MAX_PHOTO_SIZE = 2 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PHONE_RESEND_SECONDS = 60;
const EMPTY_PROFILE_FORM_VALUES = {
    first_name: "",
    middle_name: "",
    last_name: "",
    email: "",
    contact_number: "",
};

function getInitials(name, email) {
    if (name && typeof name === "string") {
        const parts = name.trim().split(/\s+/);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    }
    if (email) return email.slice(0, 2).toUpperCase();
    return "U";
}

function titleCase(value) {
    if (!value || typeof value !== "string") return "—";
    return value.charAt(0).toUpperCase() + value.slice(1);
}

function getCachedRecipient() {
    try {
        return JSON.parse(localStorage.getItem("recipient") || "{}");
    } catch {
        return {};
    }
}

function Detail({ icon: Icon, label, value }) {
    return (
        <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3">
            <Icon className="mt-0.5 size-4 text-muted-foreground" />
            <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="truncate text-sm font-medium">{value || "—"}</p>
            </div>
        </div>
    );
}

export default function Profile() {
    useDocumentTitle("NwSSU Alerts | Profile");

    const queryClient = useQueryClient();
    const fileInputRef = useRef(null);
    const previewUrlRef = useRef(null);
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [removePhoto, setRemovePhoto] = useState(false);
    const [photoError, setPhotoError] = useState("");
    const [phoneDialogOpen, setPhoneDialogOpen] = useState(false);
    const [phoneCode, setPhoneCode] = useState("");
    const [resendSeconds, setResendSeconds] = useState(0);

    function clearPhotoPreview() {
        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
            previewUrlRef.current = null;
        }
        setPhotoPreview(null);
    }

    const profileQuery = useQuery({
        queryKey: ["recipient-profile"],
        queryFn: RecipientMe,
        refetchOnWindowFocus: false,
    });

    const profile = profileQuery.data?.data;
    const hasProfile = Boolean(profile);
    const firstName = profile?.first_name;
    const middleName = profile?.middle_name;
    const lastName = profile?.last_name;
    const email = profile?.email;
    const contactNumber = profile?.contact_number;

    const profileFormValues = useMemo(() => {
        if (!hasProfile) return null;

        return {
            first_name: firstName ?? "",
            middle_name: middleName ?? "",
            last_name: lastName ?? "",
            email: email ?? "",
            contact_number: contactNumber ?? "",
        };
    }, [hasProfile, firstName, middleName, lastName, email, contactNumber]);

    const mutation = useMutation({
        mutationFn: (payload) => updateRecipientProfile(payload),
        onSuccess: (data) => {
            const nextRecipient = { ...getCachedRecipient(), ...data.data };
            localStorage.setItem("recipient", JSON.stringify(nextRecipient));
            window.dispatchEvent(
                new CustomEvent("recipient-profile-updated", { detail: nextRecipient }),
            );

            clearPhotoPreview();
            setPhotoFile(null);
            setRemovePhoto(false);
            setPhotoError("");
            setPhoneDialogOpen(false);
            setPhoneCode("");
            setResendSeconds(0);
            queryClient.invalidateQueries({ queryKey: ["recipient-profile"] });
            toast.success(data.message || "Profile updated successfully.");
        },
        onError: (error) => {
            if (error.response?.status === 422) {
                const errors = error.response.data?.errors;

                if (errors) {
                    Object.entries(errors).forEach(([key, messages]) => {
                        if (key === "photo") {
                            setPhotoError(messages[0]);
                            return;
                        }

                        form.setFieldMeta(key, (meta) => ({
                            ...meta,
                            errorMap: { onSubmit: messages[0] },
                        }));
                    });
                }

                toast.error(
                    error.response.data?.message || "Please check the highlighted fields.",
                );
                return;
            }

            toast.error(error.response?.data?.message || "Unable to update your profile.");
        },
    });

    const sendPhoneCodeMutation = useMutation({
        mutationFn: sendPhoneVerificationCode,
        onSuccess: (data) => {
            setPhoneDialogOpen(true);
            setPhoneCode("");
            setResendSeconds(PHONE_RESEND_SECONDS);
            toast.success(data.message || "Verification code sent via SMS.");
        },
        onError: (error) => {
            if (error.response?.status === 429) {
                const seconds = error.response.data?.retry_after;
                setResendSeconds(seconds || PHONE_RESEND_SECONDS);
            }

            toast.error(error.response?.data?.message || "Unable to send the verification code.");
        },
    });

    const verifyPhoneCodeMutation = useMutation({
        mutationFn: (code) => verifyPhoneVerificationCode(code),
        onSuccess: (data) => {
            const nextRecipient = { ...getCachedRecipient(), ...(data.data || {}) };
            localStorage.setItem("recipient", JSON.stringify(nextRecipient));
            window.dispatchEvent(
                new CustomEvent("recipient-profile-updated", { detail: nextRecipient }),
            );

            setPhoneDialogOpen(false);
            setPhoneCode("");
            setResendSeconds(0);
            queryClient.invalidateQueries({ queryKey: ["recipient-profile"] });
            toast.success(data.message || "Phone number verified successfully.");
        },
        onError: (error) => {
            toast.error(
                error.response?.data?.message || "Unable to verify your phone number.",
            );
        },
    });

    const form = useForm({
        defaultValues: profileFormValues ?? EMPTY_PROFILE_FORM_VALUES,
        onSubmit: async ({ value }) => {
            const result = recipientProfileSchema.safeParse(value);

            if (!result.success) {
                result.error.issues.forEach((issue) => {
                    form.setFieldMeta(issue.path[0], (meta) => ({
                        ...meta,
                        errorMap: { onSubmit: issue.message },
                    }));
                });
                return;
            }

            const payload = new FormData();
            Object.entries(result.data).forEach(([key, fieldValue]) => {
                payload.append(key, fieldValue ?? "");
            });

            if (photoFile) {
                payload.append("photo", photoFile);
            } else if (removePhoto) {
                payload.append("remove_photo", "1");
            }

            await mutation.mutateAsync(payload);
        },
    });

    useEffect(() => {
        if (!profileFormValues) return;

        form.reset(profileFormValues);
    }, [profileFormValues, form]);

    useEffect(() => () => {
        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
        }
    }, []);

    useEffect(() => {
        if (resendSeconds <= 0) return undefined;

        const timer = setInterval(() => {
            setResendSeconds((seconds) => Math.max(0, seconds - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, [resendSeconds]);

    const handlePhotoSelect = (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
            setPhotoError("Choose a JPG, PNG, or WebP image.");
            return;
        }

        if (file.size > MAX_PHOTO_SIZE) {
            setPhotoError("Photo must be 2 MB or smaller.");
            return;
        }

        clearPhotoPreview();

        const url = URL.createObjectURL(file);
        previewUrlRef.current = url;
        setPhotoPreview(url);
        setPhotoError("");
        setRemovePhoto(false);
        setPhotoFile(file);
    };

    const handleRemovePhoto = () => {
        clearPhotoPreview();
        setPhotoError("");
        setPhotoFile(null);
        setRemovePhoto(true);
    };

    const displayName = profile
        ? [profile.first_name, profile.middle_name, profile.last_name]
            .filter(Boolean)
            .join(" ")
        : getCachedRecipient().name || "Recipient";
    const photoSrc = photoPreview || (!removePhoto ? profile?.photo_url : null);
    const phoneVerified = profile?.phone_verified === true || Boolean(profile?.phone_verified_at);
    const emailVerified = profile?.email_verified === true || Boolean(profile?.email_verified_at);

    if (profileQuery.isLoading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <Spinner className="size-6" />
            </div>
        );
    }

    if (profileQuery.isError || !profile) {
        return (
            <Card className="mx-auto w-full max-w-lg">
                <CardHeader>
                    <CardTitle>Unable to load profile</CardTitle>
                    <CardDescription>
                        Please refresh the page or sign in again.
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return (
        <div className="mx-auto w-full max-w-5xl space-y-4">
            <div className="flex flex-col gap-1">
                <h1 className="text-xl font-semibold tracking-tight">Profile</h1>
                <p className="text-sm text-muted-foreground">
                    Manage your personal details and profile photo.
                </p>
            </div>

            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
                <Card className="self-start">
                    <CardContent className="flex flex-col items-center gap-5 pt-6 text-center">
                        <div className="relative">
                            <Avatar className="size-24 text-2xl">
                                <AvatarImage src={photoSrc || undefined} alt={displayName} />
                                <AvatarFallback>
                                    {getInitials(displayName, profile.email)}
                                </AvatarFallback>
                            </Avatar>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                aria-label="Change profile photo"
                                className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full border border-background bg-foreground text-background shadow-sm transition-colors hover:bg-foreground/85"
                            >
                                <Camera className="size-4" />
                            </button>
                        </div>

                        <div className="space-y-1">
                            <p className="font-medium">{displayName}</p>
                            <p className="text-sm text-muted-foreground">{profile.email}</p>
                            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                                <Badge variant="secondary">{titleCase(profile.role)}</Badge>
                                <Badge variant="outline">{titleCase(profile.status)}</Badge>
                                {emailVerified ? (
                                    <Badge
                                        variant="outline"
                                        className="border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                                    >
                                        <BadgeCheck className="size-3" />
                                        Email verified
                                    </Badge>
                                ) : (
                                    <Badge
                                        variant="outline"
                                        className="border-amber-500/30 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                                    >
                                        <Mail className="size-3" />
                                        Email unverified
                                    </Badge>
                                )}
                                {phoneVerified ? (
                                    <Badge
                                        variant="outline"
                                        className="border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                                    >
                                        <BadgeCheck className="size-3" />
                                        Phone verified
                                    </Badge>
                                ) : (
                                    <Badge
                                        variant="outline"
                                        className="border-amber-500/30 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                                    >
                                        <Phone className="size-3" />
                                        Phone unverified
                                    </Badge>
                                )}
                            </div>
                        </div>

                        <input
                            ref={fileInputRef}
                            id="recipient-photo"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={handlePhotoSelect}
                        />

                        <div className="w-full space-y-2 text-left">
                            <div className="flex items-center justify-between gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="flex-1"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <Camera className="size-4" />
                                    Change photo
                                </Button>
                                {(profile.photo || photoFile || removePhoto) && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label="Remove photo"
                                        onClick={handleRemovePhoto}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                JPG, PNG, or WebP. Maximum 2 MB.
                            </p>
                            {photoError ? (
                                <p className="text-xs text-destructive">{photoError}</p>
                            ) : null}
                        </div>

                        <Separator className="w-full" />

                        <div className="w-full space-y-3 text-left text-sm">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <UserRound className="size-4" />
                                <span className="font-mono text-xs text-foreground">
                                    {profile.id_number}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <GraduationCap className="size-4" />
                                <span>{profile.student_program || "No program on record"}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        form.handleSubmit();
                    }}
                    noValidate
                >
                    <Card>
                        <CardHeader className="border-b">
                            <CardTitle>Personal information</CardTitle>
                            <CardDescription>
                                Update the details used to contact you about alerts and reports.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="pt-5">
                            <FieldGroup>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <form.Field
                                        name="first_name"
                                        validators={{
                                            onBlur: zodFieldValidator(
                                                recipientProfileSchema.shape.first_name,
                                            ),
                                        }}
                                    >
                                        {(field) => (
                                            <Field data-invalid={!field.state.meta.isValid}>
                                                <FieldLabel htmlFor={field.name}>First name</FieldLabel>
                                                <Input
                                                    id={field.name}
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(event) =>
                                                        field.handleChange(event.target.value)
                                                    }
                                                    disabled={mutation.isPending}
                                                    aria-invalid={!field.state.meta.isValid}
                                                    autoComplete="given-name"
                                                />
                                                <FieldError
                                                    errors={field.state.meta.errors.map((message) => ({
                                                        message,
                                                    }))}
                                                />
                                            </Field>
                                        )}
                                    </form.Field>

                                    <form.Field
                                        name="middle_name"
                                        validators={{
                                            onBlur: zodFieldValidator(
                                                recipientProfileSchema.shape.middle_name,
                                            ),
                                        }}
                                    >
                                        {(field) => (
                                            <Field data-invalid={!field.state.meta.isValid}>
                                                <FieldLabel htmlFor={field.name}>
                                                    Middle name
                                                </FieldLabel>
                                                <Input
                                                    id={field.name}
                                                    value={field.state.value ?? ""}
                                                    onBlur={field.handleBlur}
                                                    onChange={(event) =>
                                                        field.handleChange(event.target.value)
                                                    }
                                                    disabled={mutation.isPending}
                                                    aria-invalid={!field.state.meta.isValid}
                                                    autoComplete="additional-name"
                                                />
                                                <FieldError
                                                    errors={field.state.meta.errors.map((message) => ({
                                                        message,
                                                    }))}
                                                />
                                            </Field>
                                        )}
                                    </form.Field>

                                    <form.Field
                                        name="last_name"
                                        validators={{
                                            onBlur: zodFieldValidator(
                                                recipientProfileSchema.shape.last_name,
                                            ),
                                        }}
                                    >
                                        {(field) => (
                                            <Field data-invalid={!field.state.meta.isValid}>
                                                <FieldLabel htmlFor={field.name}>Last name</FieldLabel>
                                                <Input
                                                    id={field.name}
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(event) =>
                                                        field.handleChange(event.target.value)
                                                    }
                                                    disabled={mutation.isPending}
                                                    aria-invalid={!field.state.meta.isValid}
                                                    autoComplete="family-name"
                                                />
                                                <FieldError
                                                    errors={field.state.meta.errors.map((message) => ({
                                                        message,
                                                    }))}
                                                />
                                            </Field>
                                        )}
                                    </form.Field>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <form.Field
                                        name="email"
                                        validators={{
                                            onBlur: zodFieldValidator(
                                                recipientProfileSchema.shape.email,
                                            ),
                                        }}
                                    >
                                        {(field) => (
                                            <Field data-invalid={!field.state.meta.isValid}>
                                                <FieldLabel htmlFor={field.name}>Email address</FieldLabel>
                                                <Input
                                                    id={field.name}
                                                    type="email"
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(event) =>
                                                        field.handleChange(event.target.value)
                                                    }
                                                    disabled={mutation.isPending}
                                                    aria-invalid={!field.state.meta.isValid}
                                                    autoComplete="email"
                                                />
                                                <FieldError
                                                    errors={field.state.meta.errors.map((message) => ({
                                                        message,
                                                    }))}
                                                />
                                            </Field>
                                        )}
                                    </form.Field>

                                    <form.Field
                                        name="contact_number"
                                        validators={{
                                            onBlur: zodFieldValidator(
                                                recipientProfileSchema.shape.contact_number,
                                            ),
                                        }}
                                    >
                                        {(field) => {
                                            const numberHasUnsavedChanges =
                                                field.state.value !== profile.contact_number;

                                            return (
                                                <Field data-invalid={!field.state.meta.isValid}>
                                                    <FieldLabel htmlFor={field.name}>Contact number</FieldLabel>
                                                    <Input
                                                        id={field.name}
                                                        inputMode="numeric"
                                                        maxLength={11}
                                                        value={field.state.value}
                                                        onBlur={field.handleBlur}
                                                        onChange={(event) =>
                                                            field.handleChange(
                                                                event.target.value
                                                                    .replace(/\D/g, "")
                                                                    .slice(0, 11),
                                                            )
                                                        }
                                                        disabled={mutation.isPending}
                                                        aria-invalid={!field.state.meta.isValid}
                                                        autoComplete="tel"
                                                    />
                                                    <FieldError
                                                        errors={field.state.meta.errors.map((message) => ({
                                                            message,
                                                        }))}
                                                    />
                                                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2">
                                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                            {phoneVerified ? (
                                                                <BadgeCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
                                                            ) : (
                                                                <Phone className="size-4" />
                                                            )}
                                                            <span>
                                                                {numberHasUnsavedChanges
                                                                    ? "Save your new number before verifying."
                                                                    : phoneVerified
                                                                        ? "Verified for SMS alerts."
                                                                        : "Verify this number to receive SMS alerts."}
                                                            </span>
                                                        </div>
                                                        {!phoneVerified && (
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                disabled={
                                                                    numberHasUnsavedChanges ||
                                                                    sendPhoneCodeMutation.isPending
                                                                }
                                                                onClick={() =>
                                                                    sendPhoneCodeMutation.mutate()
                                                                }
                                                            >
                                                                {sendPhoneCodeMutation.isPending ? (
                                                                    <Spinner />
                                                                ) : (
                                                                    <Phone className="size-4" />
                                                                )}
                                                                Verify number
                                                            </Button>
                                                        )}
                                                    </div>
                                                </Field>
                                            );
                                        }}
                                    </form.Field>
                                </div>
                            </FieldGroup>
                        </CardContent>

                        <CardContent className="border-t pt-5">
                            <FieldGroup>
                                <div>
                                    <p className="text-sm font-medium">Institutional details</p>
                                    <FieldDescription>
                                        These records are maintained by the campus administrator.
                                    </FieldDescription>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <Detail
                                        icon={UserRound}
                                        label="ID number"
                                        value={profile.id_number}
                                    />
                                    <Detail
                                        icon={ShieldCheck}
                                        label="Role"
                                        value={titleCase(profile.role)}
                                    />
                                    <Detail
                                        icon={GraduationCap}
                                        label="Program / year"
                                        value={
                                            [profile.student_program, profile.student_year]
                                                .filter(Boolean)
                                                .join(" · ") || null
                                        }
                                    />
                                    <Detail
                                        icon={CalendarDays}
                                        label="Account status"
                                        value={titleCase(profile.status)}
                                    />
                                    <div className="sm:col-span-2">
                                        <Detail
                                            icon={MapPin}
                                            label="Address"
                                            value={formatAddress(profile.address)}
                                        />
                                    </div>
                                </div>
                            </FieldGroup>
                        </CardContent>

                        <CardFooter className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-muted-foreground">
                                Contact details are used for alerts and account updates.
                            </p>
                            <Button type="submit" disabled={mutation.isPending}>
                                {mutation.isPending ? (
                                    <>
                                        <Spinner />
                                        Saving…
                                    </>
                                ) : (
                                    "Save changes"
                                )}
                            </Button>
                        </CardFooter>
                    </Card>
                </form>
            </div>

            <Dialog
                open={phoneDialogOpen}
                onOpenChange={(open) => {
                    setPhoneDialogOpen(open);

                    if (!open) {
                        setPhoneCode("");
                    }
                }}
            >
                <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Verify phone number</DialogTitle>
                        <DialogDescription>
                            Enter the 6-digit code sent to {profile.contact_number}. The code expires
                            in 10 minutes.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            verifyPhoneCodeMutation.mutate(phoneCode);
                        }}
                        className="space-y-4"
                    >
                        <div className="flex justify-center py-2">
                            <InputOTP
                                id="phone-verification-code"
                                maxLength={6}
                                pattern={REGEXP_ONLY_DIGITS}
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                value={phoneCode}
                                onChange={setPhoneCode}
                                disabled={verifyPhoneCodeMutation.isPending}
                                className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-10 *:data-[slot=input-otp-slot]:text-xl"
                            >
                                <InputOTPGroup>
                                    <InputOTPSlot index={0} />
                                    <InputOTPSlot index={1} />
                                    <InputOTPSlot index={2} />
                                </InputOTPGroup>
                                <InputOTPSeparator />
                                <InputOTPGroup>
                                    <InputOTPSlot index={3} />
                                    <InputOTPSlot index={4} />
                                    <InputOTPSlot index={5} />
                                </InputOTPGroup>
                            </InputOTP>
                        </div>

                        <DialogFooter className="flex-col gap-2 sm:flex-col">
                            <Button
                                type="submit"
                                className="w-full"
                                disabled={
                                    phoneCode.length !== 6 || verifyPhoneCodeMutation.isPending
                                }
                            >
                                {verifyPhoneCodeMutation.isPending ? (
                                    <>
                                        <Spinner />
                                        Verifying…
                                    </>
                                ) : (
                                    "Verify phone number"
                                )}
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="w-full"
                                disabled={sendPhoneCodeMutation.isPending || resendSeconds > 0}
                                onClick={() => sendPhoneCodeMutation.mutate()}
                            >
                                {sendPhoneCodeMutation.isPending ? (
                                    <>
                                        <Spinner />
                                        Sending…
                                    </>
                                ) : resendSeconds > 0 ? (
                                    `Resend in ${resendSeconds}s`
                                ) : (
                                    "Resend code"
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
