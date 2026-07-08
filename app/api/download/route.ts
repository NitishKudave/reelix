import { NextResponse } from "next/server";
const instagramUrlDirect = require("instagram-url-direct");

export async function POST(request: Request) {
  try {
    let { url } = await request.json();

    if (!url) {
      return NextResponse.json(
        { error: "URL is required" },
        { status: 400 }
      );
    }

    // Clean URL by removing query parameters that confuse scrapers
    url = url.split("?")[0];

    // Attempt 2: Use the new "Instagram Best Experience" RapidAPI Endpoint
    // First, extract the shortcode from the URL
    const shortcodeMatch = url.match(/(?:reel|p|tv)\/([^\/?#&]+)/);
    const shortcode = shortcodeMatch ? shortcodeMatch[1] : null;

    if (!shortcode) {
      return NextResponse.json({ error: "Could not extract video shortcode from URL." }, { status: 400 });
    }

    const options = {
      method: 'GET',
      headers: {
        'x-rapidapi-key': '38a026e518msh26fe1e0197d442ep1c9937jsn00a15adc1c17',
        'x-rapidapi-host': 'instagram-best-experience.p.rapidapi.com'
      }
    };
    
    // Call the exact endpoint you selected in the screenshot
    const rapidResponse = await fetch(`https://instagram-best-experience.p.rapidapi.com/post?shortcode=${shortcode}`, options);
    
    if (rapidResponse.status === 403) {
      return NextResponse.json(
        { error: "API Key is not subscribed to this new API. Please click 'Subscribe to Test'." },
        { status: 403 }
      );
    }
    
    const data = await rapidResponse.json();
    
    // Check if the API returned a specific error (like "media not found")
    if (data.status === 'error' || data.message || data.error) {
       return NextResponse.json(
        { error: `API Error: ${data.error || data.message || "Failed to fetch video"}. This API might be broken.` },
        { status: 400 }
      );
    }

    // Try to find the video URL dynamically (since different APIs use different JSON structures)
    let videoUrl = data.videoUrl || data.url || data.video_url || (data.data && (data.data.video_url || data.data.videoUrl));
    
    // Some APIs return an array of video_versions
    if (!videoUrl && data.data && data.data.video_versions && data.data.video_versions.length > 0) {
      videoUrl = data.data.video_versions[0].url;
    }

    // Bulletproof Fallback: Recursively search the entire JSON for an MP4 URL
    if (!videoUrl) {
      const findMp4 = (obj: any): string | null => {
        if (!obj) return null;
        if (typeof obj === 'string' && obj.includes('http') && (obj.includes('.mp4') || obj.includes('video'))) {
          // Check if it's a valid media URL
          return obj;
        }
        if (typeof obj === 'object') {
          for (const key of Object.keys(obj)) {
            const found = findMp4(obj[key]);
            if (found) return found;
          }
        }
        return null;
      };
      videoUrl = findMp4(data);
    }

    if (!videoUrl) {
      console.error("Unknown API Response structure:", JSON.stringify(data, null, 2));
      return NextResponse.json(
        { error: "Could not find video URL in API response. Please check your VS Code terminal for the raw JSON." },
        { status: 500 }
      );
    }

    return NextResponse.json({ url_list: [videoUrl] });
  } catch (error: any) {
    console.error("Download API Error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
