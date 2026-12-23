"use client";
import { useActionState } from "react";
import { saveCompany } from "@/app/account/actions";
import { Field } from "./contact";
export function CompanyForm() {
  const [state, action, pending] = useActionState(saveCompany, {});
  return (
    <form className="mt-8 space-y-5" action={action}>
      <Field
        label="Company"
        name="company"
        autoComplete="organization"
        defaultValue={state.details?.name}
        required
      />
      <Field
        label="Phone"
        name="phone"
        type="tel"
        autoComplete="tel"
        defaultValue={state.details?.phone}
        required
      />
      <div>
        <label className="field-label" htmlFor="address">
          Delivery address, including country
        </label>
        <textarea
          id="address"
          name="address"
          rows={3}
          required
          maxLength={500}
          defaultValue={state.details?.deliveryAddress}
          className="field"
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm font-medium text-rose-600">
          {state.error}
        </p>
      )}
      <button className="primary-button" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save company details"}
      </button>
    </form>
  );
}
