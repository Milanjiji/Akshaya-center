import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ServiceCard from "@/components/ServiceCard";

const services = [
  {
    title: "Consulting",
    description: "Strategic guidance to help you make the right decisions for your business.",
    icon: "💡",
  },
  {
    title: "Development",
    description: "Custom software and web solutions built to scale with your growth.",
    icon: "🚀",
  },
  {
    title: "Marketing",
    description: "Growth-focused marketing strategies that reach the right audience.",
    icon: "📈",
  },
  {
    title: "Support",
    description: "Ongoing maintenance and support to keep your operations running smoothly.",
    icon: "🛠️",
  },
];

export default function Home() {
  return (
    <main className="flex-1">
      <Header />
      <Hero />
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-950 mb-4">
            Our Services
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Explore the professional services we offer to help you succeed.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service) => (
            <ServiceCard key={service.title} service={service} />
          ))}
        </div>
      </section>
    </main>
  );
}
