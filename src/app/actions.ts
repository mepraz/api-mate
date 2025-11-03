"use server";

export async function fetchDataForSlug(slug: string): Promise<{ data: any; error: string | null }> {
  try {
    const encodedSlug = encodeURIComponent(slug);
    const url = `https://gop-directus.up.railway.app/items/prompts?limit=1&export=json&fields=*,category.*,category.subscriptions_id.*,sub_category.*&filter[slug][_eq]=${encodedSlug}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    const result = await response.json();
    // The API returns an array, so we'll take the first item.
    const data = result.length > 0 ? result[0] : null;

    return { data, error: null };
  } catch (error) {
    if (error instanceof Error) {
      return { data: null, error: error.message };
    }
    return { data: null, error: "An unknown error occurred." };
  }
}

export async function fetchDataForCategory(categorySlug: string): Promise<{ data: any; error: string | null }> {
  try {
    const encodedSlug = encodeURIComponent(categorySlug);
    const url = `https://gop-directus.up.railway.app/items/prompts?limit=1500&export=json&fields=slug,category.name&filter[category][slug][_eq]=${encodedSlug}`;
    
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    const result = await response.json();
    return { data: result, error: null };
  } catch (error) {
    if (error instanceof Error) {
      return { data: null, error: error.message };
    }
    return { data: null, error: "An unknown error occurred." };
  }
}
