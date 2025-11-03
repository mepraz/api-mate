import { ApiPromiseFulfiller } from "@/components/api-promise-fulfiller";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-start p-4 sm:p-8 md:p-12 lg:p-24 bg-background">
      <div className="z-10 w-full max-w-5xl items-center justify-between text-sm">
        <header className="text-center mb-8 md:mb-12">
          <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight text-foreground">
            API Promise Fulfiller
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Upload or paste your JSON, we&apos;ll extract the slugs, fetch data from a placeholder API, and merge the results for you.
          </p>
        </header>
        <ApiPromiseFulfiller />
      </div>
    </main>
  );
}
