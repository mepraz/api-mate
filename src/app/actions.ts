"use server";

export async function fetchDataForIndex(index: number): Promise<{ data: any; error: string | null }> {
  try {
    // The API uses 1-based indexing for posts
    const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${index + 1}`);
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }
    const data = await response.json();
    return { data, error: null };
  } catch (error) {
    if (error instanceof Error) {
      return { data: null, error: error.message };
    }
    return { data: null, error: "An unknown error occurred." };
  }
}
