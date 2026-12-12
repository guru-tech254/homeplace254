
import { Suspense } from "react";
import OnboardingContent from "./OnboardingContent";

type PageProps = {
  params: Promise<{
    applicationId: string;
  }>;
};

export default function OnboardingPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 p-8">
          <div className="mx-auto max-w-4xl rounded-2xl border bg-white p-8">
            <p className="text-slate-600">
              Loading your verification application...
            </p>
          </div>
        </main>
      }
    >
      <OnboardingContent params={params} />
    </Suspense>
  );
}
