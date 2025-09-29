import { NextRequest, NextResponse } from "next/server";
import { VectorizeService } from "@/lib/vectorize";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, numResults = 5 } = body;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Query is required and must be a string" },
        { status: 400 }
      );
    }

    if (numResults && (typeof numResults !== "number" || numResults <= 0 || numResults > 100)) {
      return NextResponse.json(
        { error: "numResults must be a number between 1 and 100" },
        { status: 400 }
      );
    }

    const vectorizeService = new VectorizeService();
    const documents = await vectorizeService.retrieveDocuments(query, numResults);

    return NextResponse.json({
      success: true,
      data: {
        query,
        documents,
        count: documents.length,
        formattedContext: vectorizeService.formatDocumentsForContext(documents),
        chatSources: vectorizeService.convertDocumentsToChatSources(documents),
      },
      metadata: {
        query,
        numResults,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error("Vectorize test error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal server error",
        type: error.name || "VectorizeError",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Vectorize test endpoint. Use POST method with { query: string, numResults?: number }",
    example: {
      method: "POST",
      body: {
        query: "How to call the API?",
        numResults: 5,
      },
    },
  });
}