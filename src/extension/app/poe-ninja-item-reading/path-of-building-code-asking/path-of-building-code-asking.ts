import { A_PRESS_MAY_STILL_OPEN_A_TAB_WITHIN_MS } from "../../almost-badges/models/press-limit.ts";
import { type CodeAddress, codeAddressOf } from "./code-address/code-address.ts";
import { ANSWER_FORMS, type AnswerForm } from "./models/answer-forms.ts";
import { PAGE_CODE_KINDS, type PageCodeOn } from "./models/page-code.ts";


export const pageCodeAskedWith = (askThePagesSite: typeof fetch): PageCodeOn => {
  let address: CodeAddress | null = null;
  let given: string | null = null;

  return (view) => {
    address ??= codeAddressOf(view);

    if (given !== null) {
      return { kind: PAGE_CODE_KINDS.given, code: given };
    }

    if (address === null) {
      return { kind: PAGE_CODE_KINDS.nowhere };
    }

    const itsAddress = address;

    return {
      kind: PAGE_CODE_KINDS.notAsked,
      ask: async () => {
        given = await codeAt(itsAddress, askThePagesSite);

        return given !== null;
      },
    };
  };
};

const A_CODE = /^[\w+/=-]+$/u;

const codeAt = async ({ href, form }: CodeAddress, askThePagesSite: typeof fetch): Promise<string | null> => {
  try {
    const answer = await askThePagesSite(href, { signal: AbortSignal.timeout(A_PRESS_MAY_STILL_OPEN_A_TAB_WITHIN_MS) });
    const code = answer.ok ? codeIn(await answer.text(), form) : null;

    return code !== null && A_CODE.test(code) ? code : null;
  } catch {
    return null;
  }
};

const codeIn = (body: string, form: AnswerForm): string | null => {
  switch (form) {
    case ANSWER_FORMS.text:
      return body.trim();
    case ANSWER_FORMS.json:
      return exportIn(JSON.parse(body));
  }
};

const exportIn = (answer: unknown): string | null =>
  typeof answer === "object" && answer !== null && "export" in answer && typeof answer.export === "string" ? answer.export : null;
