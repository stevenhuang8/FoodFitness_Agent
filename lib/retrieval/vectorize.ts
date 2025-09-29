import { Configuration, PipelinesApi } from "@vectorize-io/vectorize-client";

export interface VectorizeDocument {
  id: string;
  content: string;
  metadata?: Record<string, any>;
  score?: number;
}

export interface VectorizeRetrievalOptions {
  query: string;
  topK?: number;
  filters?: Record<string, any>;
}

export interface VectorizeRetrievalResult {
  documents: VectorizeDocument[];
  totalCount?: number;
}

class VectorizeRetrievalError extends Error {
  constructor(message: string, public cause?: unknown) {
    super(message);
    this.name = "VectorizeRetrievalError";
  }
}

function validateEnvironmentVariables(): void {
  const requiredEnvVars = [
    "VECTORIZE_ORG_ID",
    "VECTORIZE_PIPELINE_ID",
    "VECTORIZE_ENDPOINT",
    "VECTORIZE_ACCESS_TOKEN"
  ];

  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

  if (missingVars.length > 0) {
    throw new VectorizeRetrievalError(
      `Missing required environment variables: ${missingVars.join(", ")}`
    );
  }
}

let pipelinesApiInstance: PipelinesApi | null = null;

function getPipelinesApi(): PipelinesApi {
  if (!pipelinesApiInstance) {
    validateEnvironmentVariables();

    const configuration = new Configuration({
      accessToken: process.env.VECTORIZE_ACCESS_TOKEN!,
      basePath: process.env.VECTORIZE_ENDPOINT!,
    });

    pipelinesApiInstance = new PipelinesApi(configuration);
  }

  return pipelinesApiInstance;
}

export async function retrieveDocuments(
  options: VectorizeRetrievalOptions
): Promise<VectorizeRetrievalResult> {
  const { query, topK = 5, filters } = options;

  if (!query.trim()) {
    throw new VectorizeRetrievalError("Query cannot be empty");
  }

  if (topK <= 0 || topK > 100) {
    throw new VectorizeRetrievalError("topK must be between 1 and 100");
  }

  try {
    const pipelinesApi = getPipelinesApi();

    const response = await pipelinesApi.retrieveDocuments({
      organizationId: process.env.VECTORIZE_ORG_ID!,
      pipelineId: process.env.VECTORIZE_PIPELINE_ID!,
      retrieveDocumentsRequest: {
        question: query,
        numResults: topK,
        ...(filters && { filters }),
      },
    });

    const documents: VectorizeDocument[] = response.documents?.map((doc: any) => ({
      id: doc.id || "",
      content: doc.content || doc.text || "",
      metadata: doc.metadata || {},
      score: doc.score,
    })) || [];

    return {
      documents,
      totalCount: documents.length,
    };
  } catch (error: any) {
    const errorMessage = error?.response?.data?.message ||
                        error?.message ||
                        "Unknown error occurred during document retrieval";

    throw new VectorizeRetrievalError(
      `Failed to retrieve documents: ${errorMessage}`,
      error
    );
  }
}

export async function searchDocuments(
  query: string,
  topK: number = 5
): Promise<VectorizeDocument[]> {
  const result = await retrieveDocuments({ query, topK });
  return result.documents;
}