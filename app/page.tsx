import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center max-w-4xl mx-auto p-8">
      <div className="text-center space-y-8">
        <h1 className="text-3xl font-bold text-foreground">AI Assistant Hub</h1>
        <p className="text-lg text-muted-foreground">Choose your AI assistant type</p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/simple-agent">
            <Button
              variant="outline"
              size="lg"
              className="w-48 h-16 text-base border-border hover:bg-accent hover:text-accent-foreground"
            >
              Simple Agent
            </Button>
          </Link>

          <Link href="/rag-agent">
            <Button
              variant="outline"
              size="lg"
              className="w-48 h-16 text-base border-border hover:bg-accent hover:text-accent-foreground"
            >
              RAG Agent
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
