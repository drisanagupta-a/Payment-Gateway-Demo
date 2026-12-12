import SpotlightCard from './components/SpotlightCard/SpotlightCard';
import PaymentForm from './components/PaymentForm/PaymentForm';

function App() {
  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden bg-zinc-950 px-4 py-10 text-zinc-100 sm:px-6 sm:py-16">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.12),transparent_55%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center gap-6">
        <header className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Payment Gateway Demo
          </h1>
          <p className="mt-2 text-sm text-zinc-400 sm:text-base">
            Secure checkout form built with React &amp; Tailwind CSS
          </p>
        </header>

        <SpotlightCard
          theme="dark"
          spotlightColor="#38bdf8"
          intensity={0.16}
          spotlightSize={260}
          softness={0.7}
          shape="circle"
          borderGlow={0.65}
          proximity={80}
          smoothing={0.3}
          grain={0.04}
          ambient={false}
          flare
          className="w-full !p-6 sm:!p-8"
        >
          <PaymentForm />
        </SpotlightCard>
      </div>
    </main>
  );
}

export default App;
