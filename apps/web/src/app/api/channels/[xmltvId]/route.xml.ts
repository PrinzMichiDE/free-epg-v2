import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";
import { channels, epgDataDir } from "@/lib/epg-paths";

export async function GET(
  request: NextRequest,
  { params }: { params: { xmltvId: string } }
) {
  const { xmltvId } = params;
  const decodedId = decodeURIComponent(xmltvId);

  const db = getDatabase();
  const [channel] = await db
    .select()
    .from(channels)
    .where(eq(channels.xmltvId, decodedId))
    .limit(1);

  if (!channel) {
    return new NextResponse("Channel not found", { status: 404 });
  }

  const country = channel.country;
  const filePath = `${epgDataDir}/${country}.xml`;

  try {
    const xmlData = await import("fs").then(fs => fs.promises.readFile(filePath, "utf-8"));
    return new NextResponse(xmlData, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
      },
    });
  } catch (error) {
    console.error(`Failed to read XML file for ${country}:`, error);
    return new NextResponse("Failed to load EPG data", { status: 500 });
  }
}