export interface Service {
  title: string;
  description: string;
  icon: string;
}

export default function ServiceCard({
  service,
}: {
  service: Service;
}) {
  return (
    <div className="group relative p-8 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm hover:border-indigo-500/50 transition-all duration-300">
      <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center mb-6 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
        <span className="text-xl">{service.icon}</span>
      </div>
      <h3 className="text-xl font-semibold text-white mb-3">{service.title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">
        {service.description}
      </p>
    </div>
  );
}