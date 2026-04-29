"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { schema } from "@/lib/schema";
import { signIn, signUp } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
  FieldContent,
  FieldDescription,
  FieldSeparator,
} from "@/components/ui/field";

export default function LoginForm() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [strategy, setStrategy] = useState<"jwt" | "db-session">("jwt");
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: schema,
    },
    onSubmit: async ({ value }) => {
      const action = isSignUp ? signUp : signIn;
      const result = await action({ ...value, strategy });
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success(isSignUp ? "Account created!" : "Signed in!");
      router.push("/dashboard");
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isSignUp ? "Create an account" : "Welcome back"}</CardTitle>
        <CardDescription>
          {isSignUp
            ? "Enter your email to get started"
            : "Enter your credentials to sign in"}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="auth-form"
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
          noValidate
        >
          <FieldGroup>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="strategy">Session strategy</FieldLabel>
                <FieldDescription>
                  {strategy === "jwt" ? "JWT" : "DB session"}
                </FieldDescription>
              </FieldContent>
              <Switch
                id="strategy"
                checked={strategy === "db-session"}
                onCheckedChange={(checked) =>
                  setStrategy(checked ? "db-session" : "jwt")
                }
              />
            </Field>

            <FieldSeparator />

            <form.Field name="email">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                    {isInvalid ? (
                      <FieldError
                        errors={field.state.meta.errors}
                        className="leading-normal last:mt-0 nth-last-2:-mt-1"
                      />
                    ) : (
                      <FieldDescription>
                        We&apos;ll never share your email with anyone else.
                      </FieldDescription>
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="password">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="••••••••"
                      autoComplete={
                        isSignUp ? "new-password" : "current-password"
                      }
                    />
                    {isInvalid ? (
                      <FieldError
                        errors={field.state.meta.errors}
                        className="leading-normal last:mt-0 nth-last-2:-mt-1"
                      />
                    ) : (
                      <FieldDescription>
                        Password must be at least 8 characters.
                      </FieldDescription>
                    )}
                  </Field>
                );
              }}
            </form.Field>
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-3">
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button
              type="submit"
              form="auth-form"
              disabled={isSubmitting}
              className="w-full"
            >
              {isSubmitting
                ? isSignUp
                  ? "Creating account..."
                  : "Signing in..."
                : isSignUp
                  ? "Sign up"
                  : "Sign in"}
            </Button>
          )}
        </form.Subscribe>

        <p className="text-center text-sm text-muted-foreground">
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <Button
            variant="link"
            className="h-auto p-0"
            onClick={() => setIsSignUp(!isSignUp)}
            type="button"
          >
            {isSignUp ? "Sign in" : "Sign up"}
          </Button>
        </p>
      </CardFooter>
    </Card>
  );
}