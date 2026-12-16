import Header from "@/components/Header";
import LightLine from "@/components/LightLine";
import Hero from "@/components/Hero";
import Concept from "@/components/Concept";
import Problem from "@/components/Problem";
import Solution from "@/components/Solution";
import Features from "@/components/Features";
import Experience from "@/components/Experience";
import Works from "@/components/Works";
import Flow from "@/components/Flow";
import Faq from "@/components/Faq";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Page() {
  return (
    <>
      <Header />
      <LightLine />
      <main>
        <Hero />
        <Concept />
        <Problem />
        <Solution />
        <Features />
        <Experience />
        <Works />
        <Flow />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
