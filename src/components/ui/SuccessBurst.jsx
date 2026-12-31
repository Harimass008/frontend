/* Small leaf burst used for success states. Pure CSS; hidden for reduced motion. */
export default function SuccessBurst({ className = "", count = 12 }) {
  return (
    <span
      aria-hidden="true"
      className={`success-burst pointer-events-none absolute left-1/2 top-1/2 z-20 h-0 w-0 ${className}`}
    >
      {Array.from({ length: count }, (_, index) => (
        <i
          key={index}
          style={{
            "--burst-angle": `${(360 / count) * index}deg`,
            "--burst-delay": `${(index % 4) * 40}ms`,
            "--burst-distance": `${62 + (index % 3) * 20}px`,
          }}
        />
      ))}
    </span>
  );
}
