import SpotlightCard from './components/SpotlightCard/SpotlightCard';
import PaymentForm from './components/PaymentForm/PaymentForm';

function App() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden bg-[#20201E] px-4 py-10 text-[#F4F0E8] sm:px-6 sm:py-16">
      <div className="flex w-full max-w-lg flex-col items-center gap-6">
        <header className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-[#F4F0E8] sm:text-3xl">
            Payment Gateway Demo
          </h1>
        </header>

        <SpotlightCard
          theme="dark"
          spotlightColor="#D97745"
          intensity={0.11}
          spotlightSize={250}
          softness={0.75}
          shape="circle"
          borderGlow={0.45}
          proximity={80}
          smoothing={0.3}
          grain={0.03}
          ambient={false}
          flare
          style={{
            '--spotlight-card-surface': '#292925',
            '--spotlight-card-border': '#41413B',
            '--spotlight-card-shadow': '0 20px 44px -22px rgba(0, 0, 0, 0.55)',
          }}
          className="w-full !rounded-2xl !p-6 sm:!p-8"
        >
          <PaymentForm />
        </SpotlightCard>

        <footer className="w-full pt-1 text-center text-xs text-[#AAA69F]">
          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
          >
            <a
              href="https://razorpay.com/privacy/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm underline-offset-4 transition-colors hover:text-[#D97745] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97745]"
            >
              Privacy Policy
            </a>
            <span className="text-[#41413B]" aria-hidden="true">
              •
            </span>
            <a
              href="https://razorpay.com/terms/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm underline-offset-4 transition-colors hover:text-[#D97745] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97745]"
            >
              Terms &amp; Conditions
            </a>
          </nav>
        </footer>
      </div>
    </main>
  );
}

export default App;
