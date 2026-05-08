import InputForm from '@/components/InputForm';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
            Build Your Website
          </h1>
          <p className="mt-3 text-lg text-slate-500">
            Describe your business. Claude generates a complete website. No design decisions needed.
          </p>
        </div>
        <InputForm />
      </div>
    </main>
  );
}
