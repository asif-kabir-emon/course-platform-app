"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import PasswordInput from "@/components/Form/PasswordInput";
import PasswordStrength from "@/components/Form/PasswordStrength";
import { sendOTP } from "@/utils/auth";
import { authService } from "@/service/auth.service";

type TFormInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

const SignUpPage = () => {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<TFormInput>({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<TFormInput> = async (data) => {
    const payload = {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: data.password,
    };

    const toasterId = toast.loading("Trying to sign up!", {
      duration: 2000,
    });

    try {
      const responseData = await authService.signUpUser(payload);

      // Show error message if login is unsuccessful
      if (!responseData.success) {
        toast.error(responseData.message, {
          id: toasterId,
          duration: 2000,
        });
      } else {
        toast.success(responseData.message, {
          id: toasterId,
          duration: 2000,
        });

        if (data.email && responseData.success === true) {
          // set Temporary session to verify otp
          const expiryTime = new Date().getTime() + 10 * 60 * 1000; // 10 minutes expiration
          sessionStorage.setItem(
            "emailVerifyData",
            JSON.stringify({ email: data.email, expiry: expiryTime }),
          );

          const otpSent = await sendOTP(data.email);
          if (otpSent) {
            router.push("/verify-otp");
          }
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast.error("Failed to sign up. Please try again.", {
        id: toasterId,
        duration: 2000,
      });
    }
  };

  return (
    <div className="w-full max-w-lg">
      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xl shadow-ink/5 sm:p-9 space-y-6 sm:space-y-7">
        <div className="flex flex-col justify-center items-center gap-1">
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">Welcome</h3>
          <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
            Sign Up to{" "}
            <Link href="/" className="hover:cursor-pointer">
              {String(process.env.NEXT_PUBLIC_APP_NAME || "KV App")}
            </Link>
          </h2>
        </div>

        <hr />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-foreground">First Name</label>
              <Input
                type="text"
                autoComplete="given-name"
                placeholder="Enter your first name"
                {...register("firstName", {
                  required: "First Name is required",
                  minLength: {
                    value: 3,
                    message: "First Name must be at least 3 characters long",
                  },
                })}
                className="mt-1 h-11"
              />
              {errors.firstName && (
                <p className="text-destructive text-sm mt-1">
                  {String(errors.firstName.message)}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-foreground">Last Name</label>
              <Input
                type="text"
                autoComplete="family-name"
                placeholder="Enter your last name"
                {...register("lastName", {
                  required: "Last Name is required",
                  minLength: {
                    value: 3,
                    message: "Last Name must be at least 3 characters long",
                  },
                })}
                className="mt-1 h-11"
              />
              {errors.lastName && (
                <p className="text-destructive text-sm mt-1">
                  {String(errors.lastName.message)}
                </p>
              )}
            </div>
          </div>

          {/* Email Field */}
          <div>
            <label className="text-sm font-medium text-foreground">Email address</label>
            <Input
              type="email"
              autoComplete="email"
              placeholder="Enter your email address"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/,
                  message: "Invalid email address",
                },
              })}
              className="mt-1 h-11"
            />
            {errors.email && (
              <p className="text-destructive text-sm mt-1">
                {String(errors.email.message)}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label className="text-sm font-medium text-foreground">Password</label>
            <PasswordInput
              autoComplete="new-password"
              placeholder="Enter your password"
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters long",
                },
              })}
              className="mt-1 h-11"
            />
            <PasswordStrength password={watch("password")} />
            {errors.password && (
              <p className="text-destructive text-sm mt-1">
                {String(errors.password.message)}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <Button type="submit" className="w-full h-11 text-base mt-1">
            Sign Up
          </Button>
        </form>

        <hr />

        <div>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/sign-in" className="font-semibold text-primary hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
