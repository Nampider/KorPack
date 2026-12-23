export const companyStatuses = ["pending", "approved", "rejected"] as const;
export type CompanyStatus = (typeof companyStatuses)[number];

/** Suggested text when rejecting a company. Staff can edit it first. */
export const REJECTION_MESSAGE =
  "Thank you for your interest in KorPack. We couldn’t approve your company, so we’ve closed your request. If you think this is a mistake, please contact us.";

export interface CompanyDetails {
  name: string;
  phone: string;
  deliveryAddress: string;
}

export function readCompanyForm(data: FormData): {
  details: CompanyDetails;
  error: string | null;
} {
  const text = (key: string) => {
    const value = data.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const details = {
    name: text("company"),
    phone: text("phone"),
    deliveryAddress: text("address"),
  };
  let error: string | null = null;
  if (!details.name || details.name.length > 200)
    error = "Enter your company name (up to 200 characters).";
  else if (
    !/^[+\d][\d\s().x-]*$/i.test(details.phone) ||
    details.phone.replace(/\D/g, "").length < 7 ||
    details.phone.length > 40
  )
    error = "Enter a phone number with at least 7 digits.";
  else if (
    details.deliveryAddress.length < 10 ||
    details.deliveryAddress.length > 500
  )
    error = "Enter a full delivery address, including the country.";
  return { details, error };
}
