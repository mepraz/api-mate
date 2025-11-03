"use client";

import { useState, type ChangeEvent } from "react";
import { Copy, Download, FileJson, Loader2, Upload } from "lucide-react";
import { fetchDataForSlug } from "@/app/actions";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface JsonItem {
  slug: string;
  [key: string]: any;
}

export function ApiPromiseFulfiller() {
  const [inputJson, setInputJson] = useState<string>("");
  const [processedJson, setProcessedJson] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ current: number; total: number; slug: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setInputJson(text);
        setError(null);
      };
      reader.readAsText(file);
    }
  };

  const handleProcess = async () => {
    setIsLoading(true);
    setProgress({ current: 0, total: 0, slug: "" });
    setError(null);
    setProcessedJson("");

    let jsonData: JsonItem[];
    try {
      jsonData = JSON.parse(inputJson);
    } catch (e) {
      setError("Invalid JSON format. Please check your input.");
      setIsLoading(false);
      setProgress(null);
      return;
    }

    if (!Array.isArray(jsonData) || !jsonData.every(item => typeof item === 'object' && item !== null && 'slug' in item)) {
      setError("JSON must be an array of objects, each with a 'slug' property.");
      setIsLoading(false);
      setProgress(null);
      return;
    }
    
    setProgress({ current: 0, total: jsonData.length, slug: "" });

    const results = [];
    for (let i = 0; i < jsonData.length; i++) {
      const item = jsonData[i];
      setProgress({ current: i + 1, total: jsonData.length, slug: item.slug });

      const { data, error: apiError } = await fetchDataForSlug(item.slug);
      
      if (apiError) {
        setError(`Error fetching data for slug "${item.slug}": ${apiError}`);
        setIsLoading(false);
        setProgress(null);
        return;
      }
      
      results.push({ ...item, apiData: data });
    }

    setProcessedJson(JSON.stringify(results, null, 2));
    setIsLoading(false);
    setProgress(null);
    toast({
      title: "Processing Complete",
      description: `Successfully processed ${jsonData.length} items.`,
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
    a.download = "processed-data.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const exampleJson = JSON.stringify([
    { "slug": "my-first-post" },
    { "slug": "learning-nextjs" },
    { "slug": "api-fetching-guide" }
  ], null, 2);

  return (
    <div className="w-full space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileJson className="h-6 w-6" />
            <span>Input JSON</span>
          </CardTitle>
          <CardDescription>
            Provide your JSON data below. It should be an array of objects, each containing a &quot;slug&quot; key.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="editor">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="editor">Paste JSON</TabsTrigger>
              <TabsTrigger value="upload">Upload File</TabsTrigger>
            </TabsList>
            <TabsContent value="editor" className="mt-4">
              <Textarea
                placeholder={exampleJson}
                value={inputJson}
                onChange={(e) => setInputJson(e.target.value)}
                className="font-code h-64 min-h-[10rem] text-sm"
                disabled={isLoading}
              />
            </TabsContent>
            <TabsContent value="upload" className="mt-4">
                <div className="flex items-center justify-center w-full">
                    <Label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-accent/50 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                            <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                            <p className="text-xs text-muted-foreground">JSON file</p>
                        </div>
                        <Input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept=".json" disabled={isLoading} />
                    </Label>
                </div> 
            </TabsContent>
          </Tabs>
          <Button onClick={handleProcess} disabled={isLoading || !inputJson} className="w-full mt-4" size="lg">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              "Fulfill Promises"
            )}
          </Button>
        </CardContent>
      </Card>
      
      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isLoading && progress && progress.total > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Processing In Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={(progress.current / progress.total) * 100} className="w-full" />
            <div className="text-center text-sm text-muted-foreground">
              <p>Processing slug: <span className="font-semibold font-code">{progress.slug}</span></p>
              <p>{progress.current} of {progress.total} items</p>
            </div>
          </CardContent>
        </Card>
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
              Your JSON has been enriched with data from the API.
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
