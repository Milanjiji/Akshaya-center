import { Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default function Hero() {
  return (
    <section
      className="
        relative
        h-[calc(100vh-4rem)]
        w-full
        bg-[url('/Smiling%20Woman%20at%20Akshaya%20Center.png')]
        bg-cover
        bg-center
        bg-no-repeat
        overflow-hidden
      "
      aria-label="Hero"
    >
      {/* Trending card - bottom right */}
      <div className="absolute bottom-10 right-10 z-20 w-80">
        <Card className="border-[#293e65]/20 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-1">
              <Flame className="size-4 text-black" />
              Trending
            </CardTitle>
            <CardDescription>Aadhar services — enrolment, update, and verification.</CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Left content - vertically centered, hook image + buttons at same left edge */}
      <div className="absolute left-12 top-1/2 -translate-y-1/2 z-10 max-w-4xl flex flex-col items-start">
        <img
          src="/Bold%20Malayalam%20Message%20with%20Yellow%20Swoosh.png"
          alt="Bold Malayalam Message with Yellow Swoosh"
          className="w-full h-auto max-w-full"
        />
        <div className="mt-6 flex items-center gap-4 xl:ml-14">
          <Button variant="default" size="lg" className="flex-shrink-0 flex items-center gap-2">
            See all services
            <span className="text-sm">→</span>
          </Button>
          <Button variant="outline" size="lg" className="flex-shrink-0 flex items-center gap-2">
            See status of service
            <span className="text-sm">→</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
