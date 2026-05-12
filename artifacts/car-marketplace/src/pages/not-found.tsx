import { Link } from "wouter";
import { Car, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-muted/30">
      <div className="text-center px-4">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Car className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-7xl font-bold text-primary mb-2">404</h1>
        <h2 className="text-2xl font-semibold mb-3">Page Not Found</h2>
        <p className="text-muted-foreground max-w-sm mx-auto mb-8">
          Looks like this road leads nowhere. The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button size="lg">
              <Home className="w-4 h-4 mr-2" /> Back to Homepage
            </Button>
          </Link>
          <Link href="/cars">
            <Button size="lg" variant="outline">Browse Cars</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
