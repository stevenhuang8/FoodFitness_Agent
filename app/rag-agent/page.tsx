"use client";

import { useState } from "react";
import ChatAssistant from "@/components/chat/chat-assistant";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RagAgent() {
  const [query, setQuery] = useState("");
  const [numResults, setNumResults] = useState(5);
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testVectorize = async () => {
    if (!query.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/vectorize-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, numResults }),
      });
      const data = await res.json();
      setResponse(data);
    } catch (error) {
      setResponse({ error: "Failed to test Vectorize" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-background flex flex-col max-w-4xl mx-auto overflow-hidden">
      <div className="border-b p-4">
        <h1 className="text-xl font-semibold">RAG Agent</h1>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Vectorize Test Interface */}
        <div className="border-b p-4 bg-muted/30">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Vectorize Test</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter test query..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1"
                />
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={numResults}
                  onChange={(e) => setNumResults(Number(e.target.value))}
                  className="w-20"
                />
                <Button
                  onClick={testVectorize}
                  disabled={loading || !query.trim()}
                  variant="outline"
                >
                  {loading ? "Testing..." : "Test"}
                </Button>
              </div>

              {response && (
                <div className="mt-3">
                  <pre className="text-xs bg-background border rounded p-2 overflow-auto max-h-40">
                    {JSON.stringify(response, null, 2)}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Chat Assistant */}
        <div className="flex-1 overflow-hidden">
          <ChatAssistant />
        </div>
      </div>
    </div>
  );
}