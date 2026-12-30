import FloorMap from './FloorMap';

export default function FindUs() {
  return (
    <section id="find-us" className="bg-black px-4 py-28">
      <h2 className="mb-14 text-center font-funnel text-5xl font-bold tracking-tight text-white sm:text-6xl md:text-7xl">
        Find Us
      </h2>
      <FloorMap className="mx-auto block h-auto w-full max-w-[420px]" />
    </section>
  );
}
