import LoginForm from "@/components/login-form";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-sm">
        <LoginForm />
      </div>
    </main>
  );
}