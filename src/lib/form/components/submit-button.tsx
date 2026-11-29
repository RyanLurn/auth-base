import type { ComponentProps } from "react";
import type { Except } from "type-fest";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useFormContext } from "@/lib/form/contexts";

interface SubmitButtonProps extends Except<
  ComponentProps<typeof Button>,
  "form" | "type"
> {
  submitText?: string;
  submittingText?: string;
}

export function SubmitButton({
  submitText = "Submit",
  submittingText = "Submitting...",
  disabled,
  ...props
}: SubmitButtonProps) {
  const formContext = useFormContext();

  return (
    <formContext.Subscribe
      selector={(state) => ({
        isPristine: state.isPristine,
        canSubmit: state.canSubmit,
        isSubmitting: state.isSubmitting,
      })}
    >
      {({ isPristine, canSubmit, isSubmitting }) => (
        <Button
          disabled={isPristine || !canSubmit || isSubmitting || disabled}
          form={formContext.formId}
          type="submit"
          {...props}
        >
          {isSubmitting ? (
            <>
              <Spinner data-icon="inline-start" /> {submittingText}{" "}
            </>
          ) : (
            submitText
          )}
        </Button>
      )}
    </formContext.Subscribe>
  );
}
