import { LandingAuth } from "@/components/landing-auth";
import LandingPage from "@/components/landing-page";

export default function Home() {
  return (
    <LandingAuth>
      <LandingPage />
    </LandingAuth>
  );
}
