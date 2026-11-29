export default function Home() {
  return (
    <div className="bg-slate-950">
      <main className="relative flex min-h-screen items-center overflow-hidden px-5 py-16 sm:px-8">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-blue-600/20 blur-3xl sm:h-[36rem] sm:w-[36rem]"
        />
        <section className="relative mx-auto flex w-full max-w-3xl flex-col items-center text-center">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.18em] text-blue-400">
            Next.js
          </p>
          <h1 className="text-balance text-4xl font-semibold leading-tight text-white sm:text-5xl md:text-6xl">
            Начните проект с готовой тёмной главной
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Адаптивный интерфейс на русском языке: синий акцент, спокойный фон и
            одна кнопка, чтобы перейти к делу.
          </p>
          <a
            href="#nachat"
            className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-blue-600 px-7 text-base font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            Начать
          </a>
        </section>
      </main>
      <section
        id="nachat"
        className="border-t border-white/10 px-5 py-16 text-center sm:px-8"
      >
        <h2 className="text-2xl font-semibold text-white sm:text-3xl">
          Вы на старте
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-300">
          Статический сайт готов к публикации на Cloudflare Pages.
        </p>
      </section>
    </div>
  );
}
