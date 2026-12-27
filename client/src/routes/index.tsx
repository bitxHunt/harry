import { createFileRoute } from "@tanstack/react-router";
import { Articles } from "@/components/articles/articles";
import { Contact } from "@/components/contact/contact";
import { Experience } from "@/components/experience/experience";
import { Landing } from "@/components/landing/landing";
import { Arrival } from "@/components/loading/arrival";
import { Moth } from "@/components/moth/moth";
import { Projects } from "@/components/projects/projects";
import { BackToTop } from "@/components/shared/back-to-top";

const Home = () => (
  <Moth>
    <Arrival>
      <Landing />
      <Experience />
      <Projects />
      <Articles />
      <Contact />
    </Arrival>
    <BackToTop />
  </Moth>
);

export const Route = createFileRoute("/")({
  component: Home,
});
