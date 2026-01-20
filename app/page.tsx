"use client";

import Hero from "@/components/ui/animated-shader-hero";
import { InvoiceGenerator } from "@/components/invoice-generator";
import { useState } from "react";

export default function Home() {
  const [showGenerator, setShowGenerator] = useState(false);

  const handleGetStarted = () => {
    setShowGenerator(true);
    setTimeout(() => {
      document.getElementById('generator')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <main>
      <Hero
        trustBadge={{
          text: "Trusted by 10,000+ businesses worldwide",
          icons: ["✨"]
        }}
        headline={{
          line1: "Create Beautiful",
          line2: "Invoices Instantly"
        }}
        subtitle="Professional invoice generation made simple. Add items, calculate totals, and download in seconds. No signup required."
        buttons={{
          primary: {
            text: "Start Creating Free",
            onClick: handleGetStarted
          },
          secondary: {
            text: "See How It Works",
            onClick: handleGetStarted
          }
        }}
      />
      
      {showGenerator && (
        <div id="generator">
          <InvoiceGenerator />
        </div>
      )}
    </main>
  );
}
