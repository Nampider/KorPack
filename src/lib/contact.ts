export interface ContactDetails {
  company: string;
  message: string;
}

export const MAX_MESSAGE = 5000;

/** Uses the account's company when there is one, and the typed name if not. */
export function readContactForm(
  data: FormData,
  accountCompany: string | null,
): ContactDetails | { error: string } {
  const text = (key: string) => {
    const value = data.get(key);
    // Browsers send line breaks as two characters but count them as one.
    return typeof value === "string"
      ? value.replaceAll("\r\n", "\n").replaceAll("\0", "").trim()
      : "";
  };
  const company = accountCompany ?? text("company");
  const message = text("message");
  if (!company || company.length > 200)
    return { error: "Enter your company name (up to 200 characters)." };
  if (!message || message.length > MAX_MESSAGE)
    return { error: "Enter a message of up to 5,000 characters." };
  return { company, message };
}
