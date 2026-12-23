import Link from "@/components/link";
import { Pages, Routes } from "@/constants/enums";
import { getCurrentLocale } from "@/lib/getCurrentLocale";
import getTrans from "@/lib/translation";
import Form from "./_components/Form";

/**
 * Sign-in page that loads locale-specific translations on the server.
 */
export default async function SignInPage() {
  const locale = await getCurrentLocale();
  const translations = await getTrans(locale);

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 md:p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-primary">
            {translations.auth.login.title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {translations.auth.login.subtitle}
          </p>
        </div>

        <Form translations={translations} />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {translations.auth.login.authPrompt.message}{" "}
          <Link
            href={`/${Routes.AUTH}/${Pages.REGISTER}`}
            className="font-semibold text-primary hover:underline"
          >
            {translations.auth.login.authPrompt.signUpLinkText}
          </Link>
        </p>
      </div>
    </main>
  );
}
