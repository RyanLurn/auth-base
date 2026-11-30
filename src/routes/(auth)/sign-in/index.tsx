import { HTTP_CLIENT_ERROR_RESPONSE_STATUS_ENUM } from "@little-nebulae/http";
import { EmailSchema } from "@little-nebulae/zod-schemas";
import { useSelector } from "@tanstack/react-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BASE_ERROR_CODES } from "better-auth";
import { cn } from "cn";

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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/features/auth/client";
import { MIN_PASSWORD_LENGTH } from "@/features/auth/constants";
import {
  PasswordSchema,
  RememberMeSchema,
  SignInParamsSchema,
} from "@/features/auth/schemas";
import { getCallbackUrl } from "@/features/auth/utils";
import { useAppForm } from "@/lib/form/hooks";
import { Route as VerifyEmailRoute } from "@/routes/(auth)/verify-email";
import { RedirectSearchParamSchema } from "@/utils/schemas/redirect";

export const Route = createFileRoute("/(auth)/sign-in/")({
  validateSearch: RedirectSearchParamSchema,
  component: SignInPage,
});

function SignInPage() {
  const { redirect } = Route.useSearch();
  const navigate = Route.useNavigate();

  const signInForm = useAppForm({
    formId: "sign-in-form",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
    validators: {
      onSubmit: SignInParamsSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        // The SignInParamsSchema transforms email.
        // However, TanStack Form doesn't use the output of validators for the value.
        // So, we need to parse it again here to get the transformed email.
        const { email, password, rememberMe } = SignInParamsSchema.parse(value);

        // Sign in operation
        const { data, error } = await authClient.signIn.email({
          email,
          password,
          rememberMe,
          callbackURL: getCallbackUrl({ email, redirect }),
        });

        // Handle success case
        if (data) {
          toast.add({
            type: "success",
            title: "Signed in successfully",
            description: `Welcome back, ${data.user.name}.`,
          });
          return;
        }

        // Handle error cases
        // Invalid credentials case
        if (error.code === BASE_ERROR_CODES.INVALID_EMAIL_OR_PASSWORD.code) {
          formApi.setFieldMeta("email", (prev) => ({
            ...prev,
            errorMap: {
              onServer: [
                {
                  message:
                    error.message ??
                    BASE_ERROR_CODES.INVALID_EMAIL_OR_PASSWORD.message,
                },
              ],
            },
          }));
          formApi.setFieldMeta("password", (prev) => ({
            ...prev,
            errorMap: {
              onServer: [
                {
                  message:
                    error.message ??
                    BASE_ERROR_CODES.INVALID_EMAIL_OR_PASSWORD.message,
                },
              ],
            },
          }));
          return;
        }
        // Email isn't verified case
        if (
          error.status === HTTP_CLIENT_ERROR_RESPONSE_STATUS_ENUM.FORBIDDEN.CODE
        ) {
          await navigate({
            to: VerifyEmailRoute.to,
            search: { reason: "sign-in", email, redirect },
          });
          return;
        }
        // Other cases
        toast.add({
          type: "error",
          title: "Failed to sign in",
          description: error.message,
        });
      } catch {
        // Handle catch-all error
        toast.add({
          type: "error",
          title: "Failed to sign in",
          description:
            "Something went wrong. Please try again later or contact support.",
        });
      }
    },
  });

  const isSubmitting = useSelector(
    signInForm.store,
    (state) => state.isSubmitting,
  );

  return (
    <div className="flex size-full flex-col items-center justify-center">
      <Card className="w-full sm:max-w-sm">
        {/* Form card's header */}
        <CardHeader>
          <CardTitle className="text-xl">Sign in</CardTitle>
          <CardDescription>
            Enter your credentials below to sign in.
          </CardDescription>
        </CardHeader>
        {/* Form card's content */}
        <CardContent>
          {/* Form element */}
          <form
            id={signInForm.formId}
            onSubmit={(e) => {
              e.preventDefault();
              void signInForm.handleSubmit();
            }}
          >
            <FieldGroup>
              {/* Email field */}
              <signInForm.AppField
                name="email"
                validators={{
                  // In the case of an INVALID_EMAIL_OR_PASSWORD error,
                  // both email and password fields will be locked.
                  // This listener makes sure that when password changes,
                  // email will be re-evaluated to remove the lock.
                  onChangeListenTo: ["password"],
                  onChange: EmailSchema,
                }}
              >
                {({ TextField }) => (
                  <TextField
                    placeholder="youremail@example.com"
                    disabled={isSubmitting}
                    label="Email"
                    type="email"
                  />
                )}
              </signInForm.AppField>
              {/* Password field */}
              <signInForm.AppField
                name="password"
                validators={{
                  // In the case of an INVALID_EMAIL_OR_PASSWORD error,
                  // both email and password fields will be locked.
                  // This listener makes sure that when email changes,
                  // password will be re-evaluated to remove the lock.
                  onChangeListenTo: ["email"],
                  onChange: PasswordSchema,
                }}
              >
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <div className="flex items-center">
                        <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                        <signInForm.Subscribe
                          selector={(state) =>
                            state.fieldMeta.email?.isValid
                              ? state.values.email
                              : undefined
                          }
                        >
                          {(email) => (
                            <Link
                              to="/request-password-reset"
                              search={{ email, redirect }}
                              className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                            >
                              Forgot your password?
                            </Link>
                          )}
                        </signInForm.Subscribe>
                      </div>
                      <Input
                        onChange={(e) => field.handleChange(e.target.value)}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                        name={field.name}
                        id={field.name}
                        disabled={isSubmitting}
                        type="password"
                        placeholder={"*".repeat(MIN_PASSWORD_LENGTH)}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </signInForm.AppField>
              {/* Remember me checkbox */}
              <signInForm.AppField
                name="rememberMe"
                validators={{
                  onChange: RememberMeSchema,
                }}
              >
                {({ CheckField }) => (
                  <CheckField
                    disabled={isSubmitting}
                    className="rounded-sm"
                    label="Remember me"
                  />
                )}
              </signInForm.AppField>
            </FieldGroup>
          </form>
        </CardContent>
        {/* Form card's footer */}
        <CardFooter className="flex-col gap-y-2">
          {/* Submit button */}
          <signInForm.AppForm>
            <signInForm.SubmitButton
              submittingText="Signing in..."
              submitText="Sign in"
              className="w-full"
            />
          </signInForm.AppForm>
          {/* Sign up link */}
          <div className="w-full text-center text-muted-foreground">
            <span>Don&apos;t have an account?</span>{" "}
            <Link
              className={cn(
                isSubmitting
                  ? ""
                  : "underline underline-offset-2 hover:text-primary",
              )}
              search={{
                redirect,
              }}
              disabled={isSubmitting}
              to="/sign-up"
            >
              Sign up
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
