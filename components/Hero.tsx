import Image from "next/image";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#d8d1c4]">
      <video
        className="block h-auto w-full md:hidden"
        autoPlay
        muted
        loop
        playsInline
        poster="/images/hero-banner-poster.jpg"
        preload="auto"
        width={1600}
        height={900}
        aria-label="Man putting on a white prayer cap and a wristwatch, then walking in a mosque courtyard"
      >
        <source src="/videos/hero-banner.mp4?v=2" type="video/mp4" />
      </video>

      <div className="relative hidden h-[480px] w-full md:block lg:h-[560px]">
        <Image
          src="/images/hero-banner.jpg"
          alt="Man wearing a white prayer cap in a mosque courtyard"
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[center_28%]"
        />
      </div>

      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute inset-0 mx-auto flex max-w-6xl flex-col justify-end px-4 pb-10 sm:px-6 sm:pb-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
          Prayer caps · Made for Pakistan
        </p>
      </div>
    </section>
  );
}
