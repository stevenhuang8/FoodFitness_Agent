import { Configuration, PipelinesApi } from "@vectorize-io/vectorize-client";
import type { VectorizeDocument, VectorizeResponse } from "@/types/vectorize";
import type { ChatSource } from "@/types/chat";

export class VectorizeService {
  private pipelinesApi: any;
  private organizationId: string;
  private pipelineId: string;

  constructor() {
    // Validate required environment variables
    const requiredEnvVars = {
      VECTORIZE_ACCESS_TOKEN: process.env.VECTORIZE_ACCESS_TOKEN,
      VECTORIZE_ENDPOINT: process.env.VECTORIZE_ENDPOINT,
      VECTORIZE_ORG_ID: process.env.VECTORIZE_ORG_ID,
      VECTORIZE_PIPELINE_ID: process.env.VECTORIZE_PIPELINE_ID,
    };

    const missingVars = Object.entries(requiredEnvVars)
      .filter(([key, value]) => !value)
      .map(([key]) => key);

    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(", ")}`);
    }

    const config = new Configuration({
      accessToken: process.env.VECTORIZE_ACCESS_TOKEN,
      basePath: process.env.VECTORIZE_ENDPOINT,
    });

    this.pipelinesApi = new PipelinesApi(config);
    this.organizationId = process.env.VECTORIZE_ORG_ID!;
    this.pipelineId = process.env.VECTORIZE_PIPELINE_ID!;
  }

  async retrieveDocuments(
    question: string,
    numResults: number = 5
  ): Promise<VectorizeDocument[]> {
    try {
      console.log("Vectorize request params:", {
        organization: this.organizationId,
        pipeline: this.pipelineId,
        question,
        numResults,
      });

      const response = await this.pipelinesApi.retrieveDocuments({
        organizationId: this.organizationId,
        pipelineId: this.pipelineId,
        retrieveDocumentsRequest: {
          question,
          numResults,
        },
      });

      console.log("Vectorize response:", response);
      return response.documents || [];
    } catch (error: any) {
      console.error("Vectorize API Error:", {
        message: error?.message,
        response: error?.response,
        status: error?.response?.status,
        statusText: error?.response?.statusText,
      });

      if (error?.response?.text) {
        try {
          const errorText = await error.response.text();
          console.error("Error details:", errorText);
        } catch (textError) {
          console.error("Could not read error response text:", textError);
        }
      }

      throw new Error(`Failed to retrieve documents from Vectorize: ${error?.message || 'Unknown error'}`);
    }
  }

  formatDocumentsForContext(documents: VectorizeDocument[]): string {
    if (!documents.length) {
      return "No relevant documents found.";
    }

    return documents
      .map((doc, index) => `Document ${index + 1}:\n${doc.text}`)
      .join("\n\n---\n\n");
  }

  convertDocumentsToChatSources(documents: VectorizeDocument[]): ChatSource[] {
    return documents.map((doc) => ({
      id: doc.id,
      title: doc.source_display_name || doc.source,
      url: doc.source,
      snippet: doc.text, // Full text content for hover display
      relevancy: doc.relevancy,
      similarity: doc.similarity,
    }));
  }
}