import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const videoUrl = searchParams.get("url");

  if (!videoUrl) {
    return new NextResponse("Missing URL", { status: 400 });
  }

  try {
    const response = await fetch(videoUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Referer": "https://www.instagram.com/",
        "Accept": "*/*"
      }
    });

    if (!response.ok) {
      // If Instagram blocks it (e.g. 403 Forbidden due to IP mismatch)
      const errText = `Failed to fetch video from Instagram. Status: ${response.status}. This usually happens because Instagram locks the video URL to the IP address of the RapidAPI server.`;
      console.error(errText);
      return new NextResponse(errText, { status: response.status });
    }

    // Buffer the response instead of streaming to prevent "Network Error" drops in browser
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const headers = new Headers();
    headers.set("Content-Disposition", `attachment; filename="instagram-video-${Date.now()}.mp4"`);
    headers.set("Content-Type", "video/mp4");
    headers.set("Content-Length", buffer.length.toString());
    
    return new NextResponse(buffer, {
      status: 200,
      headers,
    });
  } catch (error: any) {
    console.error("Proxy Download Error:", error);
    return new NextResponse("Error downloading file", { status: 500 });
  }
}
