/* The second step of signing in, for people who turned on two-step login. */

export type SecondCodePrompt = { problem?: string };
/** Shows the code screen. Answers the code, or null when the person gives up. */
export type AskSecondCode = (prompt: SecondCodePrompt) => Promise<string | null>;

type Answer = { status: number; data: { requiresTwoFactor?: boolean; message?: string } };
const answerOf = (error: unknown) => (error as { response?: Answer })?.response;

export class SignInCancelled extends Error {
  constructor() {
    super("Sign-in cancelled. Enter the code from your authenticator app to sign in.");
  }
}

/**
 * Sends a sign-in request. When the server asks for the second code (202), the same request
 * goes again with `twoFactorCode`; a wrong code (401) asks once more. Everything else, such as
 * a wrong password or too many tries, goes back to the page as before.
 */
export const signInWithSecondCode = async <T extends { data: { requiresTwoFactor?: boolean } }>(
  send: (extra: { twoFactorCode?: string }) => Promise<T>,
  ask: AskSecondCode,
): Promise<T> => {
  const first = await send({});
  if (!first.data?.requiresTwoFactor) return first;

  let problem: string | undefined;
  for (;;) {
    const twoFactorCode = await ask({ problem });
    if (!twoFactorCode) throw new SignInCancelled();
    try {
      return await send({ twoFactorCode });
    } catch (error) {
      const answer = answerOf(error);
      if (answer?.status !== 401 || !answer.data?.requiresTwoFactor) throw error;
      problem = answer.data.message || "This code is wrong or has expired. Try the new one.";
    }
  }
};
