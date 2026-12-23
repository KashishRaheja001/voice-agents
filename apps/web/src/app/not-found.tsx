import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 py-32 text-center">
      <p className="font-serif text-6xl text-primary">404</p>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link href="/" className="bg-primary text-white px-6 py-3 rounded-full font-bold">Back to home</Link>
    </div>
  );
}
