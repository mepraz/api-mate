import { CategoryFetcher } from "@/components/category-fetcher";

export default function CategoryFetcherPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-start p-4 sm:p-8 md:p-12 lg:p-24 bg-background">
      <div className="z-10 w-full max-w-5xl items-center justify-between text-sm">
        <header className="text-center mb-8 md:mb-12">
          <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight text-foreground">
            Category Fetcher
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Select a category to fetch all its prompts. The result will be a JSON file containing the slug and category name.
          </p>
        </header>
        <CategoryFetcher />
      </div>
    </main>
  );
}
