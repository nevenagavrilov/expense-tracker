import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return (
    <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl shadow-slate-200/70 sm:p-10">
      <div className="mb-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
          Expense Tracker
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Start building a clearer picture of your spending.
        </p>
      </div>

      <RegisterForm />
    </section>
  );
}
