import { type ErrorsOfFields, hasErrors } from "@/lib/fieldChecks";

type MessagesOfFields = Partial<Record<string, string[]>> & { non_field_errors?: string[] };

export type FieldsExplained<Field extends string> = {
  fieldErrors: ErrorsOfFields<Field>;
  formError?: string;
};

export function explainFieldMessages<Field extends string>(
  messages: MessagesOfFields,
  fields: readonly Field[],
  fallbackMessage: string,
): FieldsExplained<Field> {
  const fieldErrors = firstMessageOfEachField(messages, fields);
  const formError = firstMessage(messages.non_field_errors);
  if (formError) return { fieldErrors, formError };
  const isRejectedWithoutReason = !hasErrors(fieldErrors);
  if (isRejectedWithoutReason) return { fieldErrors, formError: fallbackMessage };
  return { fieldErrors };
}

export function firstMessage(messages: string[] | undefined): string | undefined {
  return messages?.[0];
}

export function firstMessageOfEachField<Field extends string>(
  messages: MessagesOfFields,
  fields: readonly Field[],
): ErrorsOfFields<Field> {
  const firstMessages: ErrorsOfFields<Field> = {};
  for (const field of fields) {
    const message = firstMessage(messages[field]);
    if (message) firstMessages[field] = message;
  }
  return firstMessages;
}
