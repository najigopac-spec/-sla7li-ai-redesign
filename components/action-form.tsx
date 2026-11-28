"use client";

import type { ComponentProps, ReactNode } from "react";
import { useFormStatus } from "react-dom";

type SubmitProps = Omit<ComponentProps<"button">, "type" | "name" | "value" | "form" | "formAction"> & {
  pendingLabel?: ReactNode;
};

/** The button is presentation only: disabling it cannot remove action data. */
export function SubmitButton({ children, pendingLabel, disabled, ...props }: SubmitProps) {
  const { pending } = useFormStatus();
  return <button {...props} type="submit" disabled={disabled || pending} aria-busy={pending}>
    {pending && pendingLabel !== undefined ? pendingLabel : children}
  </button>;
}

type ActionFormProps = Omit<ComponentProps<"form">, "children"> & {
  /** Each independent action owns its own form and successful hidden controls. */
  fields: Readonly<Record<string, string | number>>;
  children?: ReactNode;
  submit: SubmitProps;
};

/** Sibling forms for multiple transitions; never nest this inside another form. */
export function ActionForm({ fields, submit, children, ...props }: ActionFormProps) {
  return <form {...props}>
    {Object.entries(fields).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
    {children}
    <SubmitButton {...submit} />
  </form>;
}
