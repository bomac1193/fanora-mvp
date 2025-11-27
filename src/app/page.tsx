export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-brand-primary via-brand-accent to-brand-secondary">
      <div className="text-center text-white">
        <h1 className="text-6xl font-bold font-display mb-6">
          Fanora
        </h1>
        <p className="text-2xl mb-4">
          Not Content. Worlds.
        </p>
        <p className="text-xl mb-8">
          Step Inside the Magic.
        </p>
        <p className="text-lg opacity-90">
          Where Fans Become Part of the Story.
        </p>
        <div className="mt-12 flex gap-4 justify-center">
          <a
            href="/worlds"
            className="px-8 py-3 bg-white text-brand-primary rounded-lg font-semibold hover:bg-opacity-90 transition"
          >
            Explore Worlds
          </a>
          <a
            href="/register"
            className="px-8 py-3 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-brand-primary transition"
          >
            Join Now
          </a>
        </div>
      </div>
    </main>
  )
}
