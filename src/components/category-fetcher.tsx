"use client";

import { useState } from "react";
import { Copy, Download, Loader2, Workflow } from "lucide-react";
import { fetchDataForCategory } from "@/app/actions";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const categories = [
    { name: "Finance", slug: "finance" },
    { name: "E-Commerce", slug: "e-commerce" },
    { name: "Sales", slug: "sales" },
    { name: "Education", slug: "education" },
    { name: "Solopreneurs", slug: "solopreneurs" },
    { name: "SEO", slug: "seo" },
    { name: "Productivity", slug: "productivity" },
    { name: "Writing", slug: "writing" },
    { name: "Business", slug: "business" },
    { name: "Marketing", slug: "marketing" },
];

export function CategoryFetcher() {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [processedJson, setProcessedJson] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleProcess = async () => {
    if (!selectedCategory) {
      setError("Please select a category first.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setProcessedJson("");

    const { data, error: apiError } = await fetchDataForCategory(selectedCategory);

    if (apiError) {
      setError(`Error fetching data for category "${selectedCategory}": ${apiError}`);
      setIsLoading(false);
      return;
    }

    // The API returns an array of objects. We want to extract slug and category name.
    const simplifiedData = data.map((item: any) => ({
      slug: item.slug,
      category: item.category.name,
    }));

    setProcessedJson(JSON.stringify(simplifiedData, null, 2));
    setIsLoading(false);
    toast({
      title: "Processing Complete",
      description: `Successfully fetched ${simplifiedData.length} items for ${selectedCategory}.`,
    });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(processedJson).then(() => {
      toast({ title: "Copied to clipboard!" });
    }).catch(err => {
      toast({ title: "Failed to copy", description: err.message, variant: "destructive" });
    });
  };

  const handleDownload = () => {
    const blob = new Blob([processedJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedCategory}-prompts.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Workflow className="h-6 w-6" />
            <span>Select Category</span>
          </CardTitle>
          <CardDescription>
            Choose a category from the list to fetch its corresponding prompts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <Select onValueChange={setSelectedCategory} value={selectedCategory} disabled={isLoading}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleProcess} disabled={isLoading || !selectedCategory} className="w-full" size="lg">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Fetching...
                </>
              ) : (
                "Fetch Prompts"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {processedJson && !isLoading && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Result</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={handleCopy}>
                  <Copy className="h-4 w-4" />
                  <span className="sr-only">Copy</span>
                </Button>
                <Button variant="outline" size="icon" onClick={handleDownload}>
                  <Download className="h-4 w-4" />
                  <span className="sr-only">Download</span>
                </Button>
              </div>
            </div>
            <CardDescription>
              The prompts for the selected category have been fetched and simplified.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96 w-full rounded-md border p-4">
              <pre><code className="font-code text-sm">{processedJson}</code></pre>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
