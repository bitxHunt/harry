import { createFileRoute } from "@tanstack/react-router";
import { Experience } from "@/components/experience/experience";
import { Landing } from "@/components/landing/landing";
import { Arrival } from "@/components/loading/arrival";
import { Moth } from "@/components/moth/moth";
import { BackToTop } from "@/components/shared/back-to-top";

const Home = () => (
  <Moth>
    <Arrival>
      <Landing />
      <Experience />
    </Arrival>
    <BackToTop />
  </Moth>
);

export const Route = createFileRoute("/")({
  component: Home,
});
